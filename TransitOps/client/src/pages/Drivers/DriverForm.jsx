import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import * as driverApi from '../../services/driverService';
import {
  DRIVER_STATUSES,
  LICENSE_CATEGORIES,
  toDateInputValue,
} from '../../utils/driverConstants';
import styles from './Drivers.module.css';

const schema = yup.object({
  name: yup.string().required('Name is required').min(2, 'Too short'),
  licenseNumber: yup.string().required('License number is required').min(5, 'Too short'),
  licenseCategory: yup.string().required('License category is required'),
  licenseExpiry: yup.string().required('License expiry is required'),
  phone: yup.string().required('Phone is required').min(7, 'Too short'),
  safetyScore: yup
    .number()
    .typeError('Safety score is required')
    .min(0, 'Min 0')
    .max(100, 'Max 100')
    .required('Safety score is required'),
  status: yup.string().required('Status is required'),
});

const DriverForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: '',
      licenseNumber: '',
      licenseCategory: 'HMV',
      licenseExpiry: '',
      phone: '',
      safetyScore: 100,
      status: 'AVAILABLE',
    },
  });

  const licenseExpiry = watch('licenseExpiry');
  const status = watch('status');
  const licenseExpired =
    licenseExpiry && new Date(licenseExpiry).setHours(23, 59, 59, 999) < Date.now();

  useEffect(() => {
    if (!isEdit) return;

    const load = async () => {
      try {
        const driver = await driverApi.getDriver(id);
        reset({
          name: driver.name,
          licenseNumber: driver.licenseNumber,
          licenseCategory: driver.licenseCategory,
          licenseExpiry: toDateInputValue(driver.licenseExpiry),
          phone: driver.phone,
          safetyScore: driver.safetyScore,
          status: driver.status,
        });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load driver');
        navigate('/drivers');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, isEdit, navigate, reset]);

  const onSubmit = async (values) => {
    if (values.status === 'AVAILABLE' && licenseExpired) {
      toast.error('Expired license cannot be set to Available. Expired licenses cannot dispatch.');
      return;
    }

    try {
      if (isEdit) {
        await driverApi.updateDriver(id, values);
        toast.success('Driver updated');
      } else {
        await driverApi.createDriver(values);
        toast.success('Driver created');
      }
      navigate('/drivers');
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
        title={isEdit ? 'Edit Driver' : 'Add Driver'}
        subtitle="Expired licenses cannot be used for trip dispatch"
      />

      <form className={styles.formCard} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.formGrid}>
          <label>
            <span>Name *</span>
            <input {...register('name')} placeholder="Full name" />
            {errors.name && <em>{errors.name.message}</em>}
          </label>

          <label>
            <span>Phone *</span>
            <input {...register('phone')} placeholder="+91…" />
            {errors.phone && <em>{errors.phone.message}</em>}
          </label>

          <label>
            <span>License Number *</span>
            <input {...register('licenseNumber')} placeholder="MH1420110001234" />
            {errors.licenseNumber && <em>{errors.licenseNumber.message}</em>}
          </label>

          <label>
            <span>License Category *</span>
            <select {...register('licenseCategory')}>
              {LICENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.licenseCategory && <em>{errors.licenseCategory.message}</em>}
          </label>

          <label>
            <span>License Expiry *</span>
            <input type="date" {...register('licenseExpiry')} />
            {errors.licenseExpiry && <em>{errors.licenseExpiry.message}</em>}
            {licenseExpired ? (
              <small className={styles.hint}>
                License is expired — Available status and dispatch are blocked.
              </small>
            ) : null}
          </label>

          <label>
            <span>Safety Score (0–100) *</span>
            <input type="number" step="0.1" {...register('safetyScore')} />
            {errors.safetyScore && <em>{errors.safetyScore.message}</em>}
          </label>

          <label className={styles.full}>
            <span>Status *</span>
            <select {...register('status')}>
              {DRIVER_STATUSES.map((s) => (
                <option
                  key={s.value}
                  value={s.value}
                  disabled={licenseExpired && s.value === 'AVAILABLE'}
                >
                  {s.label}
                </option>
              ))}
            </select>
            {errors.status && <em>{errors.status.message}</em>}
            {licenseExpired && status === 'AVAILABLE' ? (
              <small className={styles.hint}>
                Choose Off Duty or Suspended while the license is expired.
              </small>
            ) : null}
          </label>
        </div>

        <div className={styles.formActions}>
          <button type="button" className={styles.ghostBtn} onClick={() => navigate('/drivers')}>
            Cancel
          </button>
          <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEdit ? 'Update Driver' : 'Create Driver'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DriverForm;
