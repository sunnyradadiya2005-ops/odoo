import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import * as maintenanceApi from '../../services/maintenanceService';
import { getVehicleOptions } from '../../services/vehicleService';
import {
  MAINTENANCE_TYPES,
  toDateInputValue,
} from '../../utils/maintenanceConstants';
import styles from './Maintenance.module.css';

const schema = yup.object({
  vehicleId: yup.string().when('$isEdit', {
    is: false,
    then: (s) => s.required('Vehicle is required'),
    otherwise: (s) => s.optional(),
  }),
  maintenanceType: yup.string().required('Type is required'),
  description: yup.string().required('Description is required'),
  cost: yup
    .number()
    .typeError('Cost is required')
    .min(0, 'Cannot be negative')
    .required('Cost is required'),
  startDate: yup.string().required('Start date is required'),
});

const MaintenanceForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    context: { isEdit },
    defaultValues: {
      vehicleId: '',
      maintenanceType: 'ROUTINE',
      description: '',
      cost: 0,
      startDate: toDateInputValue(new Date()),
    },
  });

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const options = await getVehicleOptions();
        setVehicles(
          options.filter((v) =>
            isEdit ? true : ['AVAILABLE', 'IN_SHOP'].includes(v.status)
          )
        );

        if (isEdit) {
          const record = await maintenanceApi.getMaintenance(id);
          if (record.status === 'CLOSED') {
            toast.error('Closed maintenance cannot be edited');
            navigate(`/maintenance/${id}`);
            return;
          }
          reset({
            vehicleId: record.vehicleId,
            maintenanceType: record.maintenanceType,
            description: record.description,
            cost: record.cost,
            startDate: toDateInputValue(record.startDate),
          });
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load form');
        navigate('/maintenance');
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, [id, isEdit, navigate, reset]);

  const onSubmit = async (values) => {
    try {
      if (isEdit) {
        await maintenanceApi.updateMaintenance(id, {
          maintenanceType: values.maintenanceType,
          description: values.description,
          cost: values.cost,
          startDate: values.startDate,
        });
        toast.success('Maintenance updated');
        navigate(`/maintenance/${id}`);
      } else {
        const record = await maintenanceApi.createMaintenance(values);
        toast.success('Maintenance opened — vehicle moved In Shop');
        navigate(`/maintenance/${record.id}`);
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
        title={isEdit ? 'Edit Maintenance' : 'Open Maintenance'}
        subtitle="Opening a job automatically sets the vehicle status to In Shop"
      />

      <form className={styles.formCard} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.formGrid}>
          {!isEdit ? (
            <label className={styles.full}>
              <span>Vehicle *</span>
              <select {...register('vehicleId')}>
                <option value="">Select vehicle</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} — {v.vehicleName} ({v.status})
                  </option>
                ))}
              </select>
              {errors.vehicleId && <em>{errors.vehicleId.message}</em>}
            </label>
          ) : null}

          <label>
            <span>Maintenance Type *</span>
            <select {...register('maintenanceType')}>
              {MAINTENANCE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {errors.maintenanceType && <em>{errors.maintenanceType.message}</em>}
          </label>

          <label>
            <span>Cost *</span>
            <input type="number" step="0.01" {...register('cost')} />
            {errors.cost && <em>{errors.cost.message}</em>}
          </label>

          <label>
            <span>Start Date *</span>
            <input type="date" {...register('startDate')} />
            {errors.startDate && <em>{errors.startDate.message}</em>}
          </label>

          <label className={styles.full}>
            <span>Description *</span>
            <textarea rows={4} {...register('description')} placeholder="Work details…" />
            {errors.description && <em>{errors.description.message}</em>}
          </label>
        </div>

        <div className={styles.formActions}>
          <button
            type="button"
            className={styles.ghostBtn}
            onClick={() => navigate('/maintenance')}
          >
            Cancel
          </button>
          <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEdit ? 'Update' : 'Open Job'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MaintenanceForm;
