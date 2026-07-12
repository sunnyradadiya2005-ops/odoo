import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  FiArrowLeft,
  FiCheckCircle,
  FiEdit2,
  FiPlay,
  FiSlash,
  FiXCircle,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import * as tripApi from '../../services/tripService';
import { formatDateTime, formatKm } from '../../utils/tripConstants';
import styles from './Trips.module.css';

const completeSchema = yup.object({
  actualDistance: yup
    .number()
    .typeError('Actual distance is required')
    .positive('Must be greater than 0')
    .required('Actual distance is required'),
  fuelConsumed: yup
    .number()
    .transform((value, original) => (original === '' || original === null ? undefined : value))
    .nullable()
    .min(0, 'Cannot be negative'),
  notes: yup.string().nullable(),
});

const TripDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const canManage = hasRole('ADMIN', 'FLEET_MANAGER');
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showComplete, setShowComplete] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(completeSchema),
    defaultValues: { actualDistance: '', fuelConsumed: '', notes: '' },
  });

  const load = async () => {
    setLoading(true);
    try {
      const data = await tripApi.getTrip(id);
      setTrip(data);
      reset({
        actualDistance: data.plannedDistance || '',
        fuelConsumed: data.fuelConsumed || '',
        notes: data.notes || '',
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Trip not found');
      navigate('/trips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const canComplete =
    trip?.status === 'DISPATCHED' &&
    (canManage || (user?.role === 'DRIVER' && user?.driverId === trip?.driverId));

  const runAction = async (action, successMessage) => {
    setBusy(true);
    try {
      await action();
      toast.success(successMessage);
      await load();
      setShowComplete(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  const onComplete = async (values) => {
    await runAction(() => tripApi.completeTrip(id, values), 'Trip completed');
  };

  if (loading) return <div className={styles.loading}>Loading trip…</div>;
  if (!trip) return null;

  return (
    <div className={styles.page}>
      <PageHeader
        title={`${trip.source} → ${trip.destination}`}
        subtitle={`Workflow status: ${trip.status}`}
        actions={
          <>
            <Link to="/trips" className={styles.ghostBtn}>
              <FiArrowLeft /> Back
            </Link>
            {canManage && trip.status === 'DRAFT' ? (
              <Link to={`/trips/${trip.id}/edit`} className={styles.ghostBtn}>
                <FiEdit2 /> Edit
              </Link>
            ) : null}
          </>
        }
      />

      <div className={styles.workflow}>
        {['DRAFT', 'DISPATCHED', 'COMPLETED'].map((step, index) => (
          <div
            key={step}
            className={`${styles.step} ${
              trip.status === step ||
              (trip.status === 'CANCELLED' && step !== 'COMPLETED') ||
              (['DISPATCHED', 'COMPLETED'].includes(trip.status) && index === 0) ||
              (trip.status === 'COMPLETED' && index <= 2) ||
              (trip.status === 'DISPATCHED' && index <= 1)
                ? styles.stepActive
                : ''
            } ${trip.status === 'CANCELLED' ? styles.stepCancelled : ''}`}
          >
            <span>{index + 1}</span>
            <strong>{step === 'COMPLETED' && trip.status === 'CANCELLED' ? 'CANCELLED' : step}</strong>
          </div>
        ))}
      </div>

      <div className={styles.actionBar}>
        {canManage && trip.status === 'DRAFT' ? (
          <button
            type="button"
            className={styles.primaryBtn}
            disabled={busy}
            onClick={() => runAction(() => tripApi.dispatchTrip(id), 'Trip dispatched')}
          >
            <FiPlay /> Dispatch
          </button>
        ) : null}

        {canComplete ? (
          <button
            type="button"
            className={styles.primaryBtn}
            disabled={busy}
            onClick={() => setShowComplete((v) => !v)}
          >
            <FiCheckCircle /> Complete
          </button>
        ) : null}

        {canManage && ['DRAFT', 'DISPATCHED'].includes(trip.status) ? (
          <button
            type="button"
            className={styles.dangerBtn}
            disabled={busy}
            onClick={() => {
              if (!window.confirm('Cancel this trip?')) return;
              runAction(() => tripApi.cancelTrip(id), 'Trip cancelled');
            }}
          >
            <FiXCircle /> Cancel
          </button>
        ) : null}

        {trip.status === 'CANCELLED' ? (
          <span className={styles.cancelledNote}>
            <FiSlash /> This trip was cancelled
          </span>
        ) : null}
      </div>

      {showComplete ? (
        <form className={styles.formCard} onSubmit={handleSubmit(onComplete)} noValidate>
          <h3 className={styles.completeTitle}>Complete Trip</h3>
          <div className={styles.formGrid}>
            <label>
              <span>Actual Distance (km) *</span>
              <input type="number" step="0.1" {...register('actualDistance')} />
              {errors.actualDistance && <em>{errors.actualDistance.message}</em>}
            </label>
            <label>
              <span>Fuel Consumed (L)</span>
              <input type="number" step="0.1" {...register('fuelConsumed')} />
              {errors.fuelConsumed && <em>{errors.fuelConsumed.message}</em>}
            </label>
            <label className={styles.full}>
              <span>Notes</span>
              <textarea rows={3} {...register('notes')} />
            </label>
          </div>
          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => setShowComplete(false)}
            >
              Close
            </button>
            <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Completing…' : 'Confirm Complete'}
            </button>
          </div>
        </form>
      ) : null}

      <div className={styles.detailGrid}>
        <section className={styles.detailCard}>
          <h2>Trip Details</h2>
          <dl className={styles.dl}>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={trip.status} />
              </dd>
            </div>
            <div>
              <dt>Cargo Weight</dt>
              <dd>{trip.cargoWeight} kg</dd>
            </div>
            <div>
              <dt>Planned Distance</dt>
              <dd>{formatKm(trip.plannedDistance)}</dd>
            </div>
            <div>
              <dt>Actual Distance</dt>
              <dd>{trip.actualDistance != null ? formatKm(trip.actualDistance) : '—'}</dd>
            </div>
            <div>
              <dt>Fuel Consumed</dt>
              <dd>{trip.fuelConsumed != null ? `${trip.fuelConsumed} L` : '—'}</dd>
            </div>
            <div>
              <dt>Dispatch Date</dt>
              <dd>{formatDateTime(trip.dispatchDate)}</dd>
            </div>
            <div>
              <dt>Completion Date</dt>
              <dd>{formatDateTime(trip.completionDate)}</dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>{trip.notes || '—'}</dd>
            </div>
          </dl>
        </section>

        <section className={styles.detailCard}>
          <h2>Assignments</h2>
          <dl className={styles.dl}>
            <div>
              <dt>Vehicle</dt>
              <dd>
                {trip.vehicle?.registrationNumber} — {trip.vehicle?.vehicleName}
              </dd>
            </div>
            <div>
              <dt>Vehicle Status</dt>
              <dd>
                <StatusBadge status={trip.vehicle?.status} />
              </dd>
            </div>
            <div>
              <dt>Capacity</dt>
              <dd>{trip.vehicle?.capacity} kg</dd>
            </div>
            <div>
              <dt>Driver</dt>
              <dd>{trip.driver?.name}</dd>
            </div>
            <div>
              <dt>Driver Status</dt>
              <dd>
                <StatusBadge status={trip.driver?.status} />
              </dd>
            </div>
            <div>
              <dt>License</dt>
              <dd>
                {trip.driver?.licenseNumber} · exp{' '}
                {trip.driver?.licenseExpiry
                  ? new Date(trip.driver.licenseExpiry).toLocaleDateString()
                  : '—'}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
};

export default TripDetail;
