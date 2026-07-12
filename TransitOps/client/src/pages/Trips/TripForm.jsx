import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import * as tripApi from '../../services/tripService';
import { getVehicleOptions } from '../../services/vehicleService';
import { getDriverOptions } from '../../services/driverService';
import styles from './Trips.module.css';

const schema = yup.object({
  vehicleId: yup.string().required('Vehicle is required'),
  driverId: yup.string().required('Driver is required'),
  source: yup.string().required('Source is required'),
  destination: yup.string().required('Destination is required'),
  cargoWeight: yup
    .number()
    .typeError('Cargo weight is required')
    .positive('Must be greater than 0')
    .required('Cargo weight is required'),
  plannedDistance: yup
    .number()
    .typeError('Planned distance is required')
    .positive('Must be greater than 0')
    .required('Planned distance is required'),
  notes: yup.string().nullable(),
});

const TripForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      vehicleId: '',
      driverId: '',
      source: '',
      destination: '',
      cargoWeight: '',
      plannedDistance: '',
      notes: '',
    },
  });

  const selectedVehicleId = watch('vehicleId');
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const cargoWeight = Number(watch('cargoWeight') || 0);
  const overCapacity =
    selectedVehicle && cargoWeight > 0 && cargoWeight > Number(selectedVehicle.capacity);

  useEffect(() => {
    if (!hasRole('ADMIN', 'FLEET_MANAGER')) {
      toast.error('Only Fleet Managers can create or edit trips');
      navigate('/trips');
    }
  }, [hasRole, navigate]);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [vehicleOptions, driverOptions] = await Promise.all([
          getVehicleOptions(),
          getDriverOptions({ dispatchableOnly: 'true' }),
        ]);
        const freeVehicles = vehicleOptions.filter((v) => v.status === 'AVAILABLE');
        const freeDrivers = driverOptions.filter(
          (d) => d.status === 'AVAILABLE' && !d.licenseExpired
        );
        setVehicles(freeVehicles);
        setDrivers(freeDrivers);

        if (isEdit) {
          const trip = await tripApi.getTrip(id);
          if (trip.status !== 'DRAFT') {
            toast.error('Only draft trips can be edited');
            navigate(`/trips/${id}`);
            return;
          }
          // Keep current assignment visible even if no longer free
          if (trip.vehicle && !freeVehicles.some((v) => v.id === trip.vehicleId)) {
            setVehicles((prev) => [trip.vehicle, ...prev]);
          }
          if (trip.driver && !freeDrivers.some((d) => d.id === trip.driverId)) {
            setDrivers((prev) => [
              {
                ...trip.driver,
                licenseExpired: false,
              },
              ...prev,
            ]);
          }
          reset({
            vehicleId: trip.vehicleId,
            driverId: trip.driverId,
            source: trip.source,
            destination: trip.destination,
            cargoWeight: trip.cargoWeight,
            plannedDistance: trip.plannedDistance,
            notes: trip.notes || '',
          });
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load form data');
        navigate('/trips');
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, [id, isEdit, navigate, reset]);

  const onSubmit = async (values) => {
    if (overCapacity) {
      toast.error('Cargo weight exceeds vehicle capacity');
      return;
    }

    try {
      if (isEdit) {
        await tripApi.updateTrip(id, values);
        toast.success('Trip updated');
        navigate(`/trips/${id}`);
      } else {
        const trip = await tripApi.createTrip(values);
        toast.success('Draft trip created');
        navigate(`/trips/${trip.id}`);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.errors?.[0]?.message ||
          'Save failed'
      );
    }
  };

  if (loading) return <div className={styles.loading}>Loading form…</div>;

  return (
    <div className={styles.page}>
      <PageHeader
        title={isEdit ? 'Edit Draft Operation' : 'Create Transport Operation'}
        subtitle="Operations start in Draft. Dispatch validates vehicle, driver, and license rules."
      />

      <form className={styles.formCard} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.formGrid}>
          <label>
            <span>Vehicle *</span>
            <select {...register('vehicleId')}>
              <option value="">Select vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber} — {v.vehicleName} ({v.capacity} kg)
                </option>
              ))}
            </select>
            {errors.vehicleId && <em>{errors.vehicleId.message}</em>}
          </label>

          <label>
            <span>Driver *</span>
            <select {...register('driverId')}>
              <option value="">Select free driver</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.licenseNumber}
                </option>
              ))}
            </select>
            {errors.driverId && <em>{errors.driverId.message}</em>}
            {!drivers.length ? (
              <small className={styles.hint}>No free (Available) drivers right now</small>
            ) : null}
          </label>

          <label>
            <span>Source *</span>
            <input {...register('source')} placeholder="Origin city / hub" />
            {errors.source && <em>{errors.source.message}</em>}
          </label>

          <label>
            <span>Destination *</span>
            <input {...register('destination')} placeholder="Destination city / hub" />
            {errors.destination && <em>{errors.destination.message}</em>}
          </label>

          <label>
            <span>Cargo Weight (kg) *</span>
            <input type="number" step="0.1" {...register('cargoWeight')} />
            {errors.cargoWeight && <em>{errors.cargoWeight.message}</em>}
            {overCapacity ? (
              <small className={styles.hint}>
                Exceeds capacity ({selectedVehicle.capacity} kg)
              </small>
            ) : null}
          </label>

          <label>
            <span>Planned Distance (km) *</span>
            <input type="number" step="0.1" {...register('plannedDistance')} />
            {errors.plannedDistance && <em>{errors.plannedDistance.message}</em>}
          </label>

          <label className={styles.full}>
            <span>Notes</span>
            <textarea rows={3} {...register('notes')} placeholder="Optional operational notes" />
          </label>
        </div>

        <div className={styles.formActions}>
          <button type="button" className={styles.ghostBtn} onClick={() => navigate('/trips')}>
            Cancel
          </button>
          <button
            type="submit"
            className={styles.primaryBtn}
            disabled={isSubmitting || overCapacity}
          >
            {isSubmitting ? 'Saving…' : isEdit ? 'Update Draft' : 'Create Draft'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TripForm;
