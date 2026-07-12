import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import * as vehicleApi from '../../services/vehicleService';
import { VEHICLE_STATUSES, VEHICLE_TYPES } from '../../utils/vehicleConstants';
import styles from './Vehicles.module.css';

const schema = yup.object({
  registrationNumber: yup
    .string()
    .required('Registration number is required')
    .min(3, 'Too short')
    .max(30, 'Too long'),
  vehicleName: yup.string().required('Vehicle name is required'),
  vehicleModel: yup.string().required('Model is required'),
  vehicleType: yup.string().required('Type is required'),
  capacity: yup
    .number()
    .typeError('Capacity is required')
    .positive('Capacity must be greater than 0')
    .required('Capacity is required'),
  odometer: yup
    .number()
    .typeError('Odometer must be a number')
    .min(0, 'Cannot be negative')
    .required('Odometer is required'),
  acquisitionCost: yup
    .number()
    .typeError('Acquisition cost must be a number')
    .min(0, 'Cannot be negative')
    .required('Acquisition cost is required'),
  status: yup.string().required('Status is required'),
  region: yup.string().required('Region is required'),
});

const VehicleForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [currentStatus, setCurrentStatus] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      registrationNumber: '',
      vehicleName: '',
      vehicleModel: '',
      vehicleType: 'TRUCK',
      capacity: '',
      odometer: 0,
      acquisitionCost: 0,
      status: 'AVAILABLE',
      region: '',
    },
  });

  useEffect(() => {
    if (!isEdit) return;

    const load = async () => {
      try {
        const vehicle = await vehicleApi.getVehicle(id);
        setCurrentStatus(vehicle.status);
        reset({
          registrationNumber: vehicle.registrationNumber,
          vehicleName: vehicle.vehicleName,
          vehicleModel: vehicle.vehicleModel,
          vehicleType: vehicle.vehicleType,
          capacity: vehicle.capacity,
          odometer: vehicle.odometer,
          acquisitionCost: vehicle.acquisitionCost,
          status: vehicle.status,
          region: vehicle.region,
        });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load vehicle');
        navigate('/vehicles');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, isEdit, navigate, reset]);

  const onSubmit = async (values) => {
    try {
      if (isEdit) {
        await vehicleApi.updateVehicle(id, values);
        toast.success('Vehicle updated');
      } else {
        await vehicleApi.createVehicle(values);
        toast.success('Vehicle created');
      }
      navigate('/vehicles');
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.message ||
        'Save failed';
      toast.error(message);
    }
  };

  const statusOptions =
    currentStatus === 'RETIRED'
      ? VEHICLE_STATUSES.filter((s) => s.value !== 'AVAILABLE')
      : VEHICLE_STATUSES;

  if (loading) {
    return <div className={styles.loading}>Loading form…</div>;
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title={isEdit ? 'Edit Vehicle' : 'Add Vehicle'}
        subtitle="Registration must be unique across the fleet"
      />

      <form className={styles.formCard} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.formGrid}>
          <label>
            <span>Registration Number *</span>
            <input {...register('registrationNumber')} placeholder="MH-12-AB-1234" />
            {errors.registrationNumber && (
              <em>{errors.registrationNumber.message}</em>
            )}
          </label>

          <label>
            <span>Vehicle Name *</span>
            <input {...register('vehicleName')} placeholder="North Hauler 01" />
            {errors.vehicleName && <em>{errors.vehicleName.message}</em>}
          </label>

          <label>
            <span>Model *</span>
            <input {...register('vehicleModel')} placeholder="Tata Prima 5530" />
            {errors.vehicleModel && <em>{errors.vehicleModel.message}</em>}
          </label>

          <label>
            <span>Type *</span>
            <select {...register('vehicleType')}>
              {VEHICLE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {errors.vehicleType && <em>{errors.vehicleType.message}</em>}
          </label>

          <label>
            <span>Capacity (kg) *</span>
            <input type="number" step="0.1" {...register('capacity')} />
            {errors.capacity && <em>{errors.capacity.message}</em>}
          </label>

          <label>
            <span>Odometer (km) *</span>
            <input type="number" step="0.1" {...register('odometer')} />
            {errors.odometer && <em>{errors.odometer.message}</em>}
          </label>

          <label>
            <span>Acquisition Cost *</span>
            <input type="number" step="0.01" {...register('acquisitionCost')} />
            {errors.acquisitionCost && <em>{errors.acquisitionCost.message}</em>}
          </label>

          <label>
            <span>Status *</span>
            <select {...register('status')}>
              {statusOptions.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            {errors.status && <em>{errors.status.message}</em>}
            {currentStatus === 'RETIRED' ? (
              <small className={styles.hint}>Retired vehicles cannot be set to Available.</small>
            ) : null}
          </label>

          <label className={styles.full}>
            <span>Region *</span>
            <input {...register('region')} placeholder="West / Pune Hub" />
            {errors.region && <em>{errors.region.message}</em>}
          </label>
        </div>

        <div className={styles.formActions}>
          <button type="button" className={styles.ghostBtn} onClick={() => navigate('/vehicles')}>
            Cancel
          </button>
          <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEdit ? 'Update Vehicle' : 'Create Vehicle'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VehicleForm;
