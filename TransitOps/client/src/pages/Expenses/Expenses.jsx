import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import * as expenseApi from '../../services/expenseService';
import { getVehicleOptions } from '../../services/vehicleService';
import styles from './Expenses.module.css';

const CATEGORIES = ['FUEL', 'MAINTENANCE', 'TOLL', 'OTHER'];

const schema = yup.object({
  category: yup.string().required(),
  amount: yup.number().typeError('Required').positive().required(),
  description: yup.string().required('Description is required'),
  vehicleId: yup.string().nullable(),
  date: yup.string().required(),
});

const Expenses = () => {
  const [items, setItems] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      category: 'TOLL',
      amount: '',
      description: '',
      vehicleId: '',
      date: new Date().toISOString().slice(0, 10),
    },
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (category) params.category = category;
      const [result, options] = await Promise.all([
        expenseApi.getExpenses(params),
        getVehicleOptions(),
      ]);
      setItems(result.items);
      setVehicles(options);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => { load(); }, [load]);

  const onSubmit = async (values) => {
    try {
      await expenseApi.createExpense({
        ...values,
        vehicleId: values.vehicleId || null,
      });
      toast.success('Expense added');
      reset();
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete expense?')) return;
    try {
      await expenseApi.deleteExpense(id);
      toast.success('Deleted');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Expenses"
        subtitle="Fuel, Maintenance, Toll, and Other operational costs"
        actions={
          <button type="button" className={styles.primaryBtn} onClick={() => setShowForm((v) => !v)}>
            <FiPlus /> {showForm ? 'Close' : 'Add Expense'}
          </button>
        }
      />

      <div className={styles.toolbar}>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {showForm ? (
        <form className={styles.card} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={styles.grid}>
            <label>
              <span>Category *</span>
              <select {...register('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label>
              <span>Amount *</span>
              <input type="number" step="0.01" {...register('amount')} />
              {errors.amount && <em>{errors.amount.message}</em>}
            </label>
            <label>
              <span>Date *</span>
              <input type="date" {...register('date')} />
            </label>
            <label>
              <span>Vehicle</span>
              <select {...register('vehicleId')}>
                <option value="">Optional</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>{v.registrationNumber}</option>
                ))}
              </select>
            </label>
            <label className={styles.full}>
              <span>Description *</span>
              <input {...register('description')} />
              {errors.description && <em>{errors.description.message}</em>}
            </label>
          </div>
          <div className={styles.actions}>
            <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save Expense'}
            </button>
          </div>
        </form>
      ) : null}

      <div className={styles.card}>
        {loading ? <div className={styles.muted}>Loading…</div> : items.length === 0 ? (
          <EmptyState title="No expenses" message="Add tolls, maintenance, or other costs." />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Vehicle</th>
                  <th>Amount</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.date).toLocaleDateString()}</td>
                    <td><StatusBadge status={item.category} /></td>
                    <td>{item.description}</td>
                    <td>{item.vehicle?.registrationNumber || '—'}</td>
                    <td>₹{Number(item.amount).toLocaleString('en-IN')}</td>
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

export default Expenses;
