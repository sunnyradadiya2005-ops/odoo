import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import * as fuelApi from '../../services/fuelService';
import { getVehicleOptions } from '../../services/vehicleService';
import styles from './Fuel.module.css';

const schema = yup.object({
  vehicleId: yup.string().required('Vehicle is required'),
  liters: yup.number().typeError('Required').positive('Must be > 0').required(),
  cost: yup.number().typeError('Required').min(0).required(),
  date: yup.string().required('Date is required'),
  odometer: yup.number().transform((v, o) => (o === '' ? undefined : v)).nullable().min(0),
});

const Fuel = () => {
  const [items, setItems] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      vehicleId: '',
      liters: '',
      cost: '',
      date: new Date().toISOString().slice(0, 10),
      odometer: '',
    },
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [logs, options] = await Promise.all([fuelApi.getFuelLogs({ limit: 50 }), getVehicleOptions()]);
      setItems(logs.items);
      setVehicles(options);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load fuel logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onSubmit = async (values) => {
    try {
      await fuelApi.createFuelLog(values);
      toast.success('Fuel log added');
      reset();
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this fuel log?')) return;
    try {
      await fuelApi.deleteFuelLog(id);
      toast.success('Deleted');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Fuel Logs"
        subtitle="Track liters, cost, and optional trip linkage"
        actions={
          <button type="button" className={styles.primaryBtn} onClick={() => setShowForm((v) => !v)}>
            <FiPlus /> {showForm ? 'Close' : 'Add Fuel Log'}
          </button>
        }
      />

      {showForm ? (
        <form className={styles.card} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={styles.grid}>
            <label>
              <span>Vehicle *</span>
              <select {...register('vehicleId')}>
                <option value="">Select</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>{v.registrationNumber}</option>
                ))}
              </select>
              {errors.vehicleId && <em>{errors.vehicleId.message}</em>}
            </label>
            <label>
              <span>Liters *</span>
              <input type="number" step="0.1" {...register('liters')} />
              {errors.liters && <em>{errors.liters.message}</em>}
            </label>
            <label>
              <span>Cost *</span>
              <input type="number" step="0.01" {...register('cost')} />
              {errors.cost && <em>{errors.cost.message}</em>}
            </label>
            <label>
              <span>Date *</span>
              <input type="date" {...register('date')} />
            </label>
            <label>
              <span>Odometer</span>
              <input type="number" step="0.1" {...register('odometer')} />
            </label>
          </div>
          <div className={styles.actions}>
            <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save Fuel Log'}
            </button>
          </div>
        </form>
      ) : null}

      <div className={styles.card}>
        {loading ? <div className={styles.muted}>Loading…</div> : items.length === 0 ? (
          <EmptyState title="No fuel logs" message="Record your first fill-up." />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Vehicle</th>
                  <th>Liters</th>
                  <th>Cost</th>
                  <th>Trip</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.date).toLocaleDateString()}</td>
                    <td>{item.vehicle?.registrationNumber}</td>
                    <td>{item.liters}</td>
                    <td>₹{Number(item.cost).toLocaleString('en-IN')}</td>
                    <td>{item.trip ? `${item.trip.source}→${item.trip.destination}` : '—'}</td>
                    <td>
                      <button type="button" className={styles.iconBtn} onClick={() => onDelete(item.id)}>
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Fuel;
