import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FiPlus } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import * as fuelApi from '../../services/fuelService';
import * as expenseApi from '../../services/expenseService';
import { getVehicleOptions } from '../../services/vehicleService';
import styles from './FuelExpenses.module.css';

const fuelSchema = yup.object({
  vehicleId: yup.string().required('Vehicle required'),
  liters: yup.number().typeError('Required').positive().required(),
  cost: yup.number().typeError('Required').min(0).required(),
  date: yup.string().required(),
});

const expenseSchema = yup.object({
  category: yup.string().required(),
  amount: yup.number().typeError('Required').positive().required(),
  description: yup.string().required(),
  vehicleId: yup.string().nullable(),
  date: yup.string().required(),
});

const FuelExpenses = () => {
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(null);

  const fuelForm = useForm({
    resolver: yupResolver(fuelSchema),
    defaultValues: {
      vehicleId: '',
      liters: '',
      cost: '',
      date: new Date().toISOString().slice(0, 10),
    },
  });

  const expenseForm = useForm({
    resolver: yupResolver(expenseSchema),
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
      const [fuel, exp, options] = await Promise.all([
        fuelApi.getFuelLogs({ limit: 20 }),
        expenseApi.getExpenses({ limit: 20 }),
        getVehicleOptions(),
      ]);
      setFuelLogs(fuel.items);
      setExpenses(exp.items);
      setVehicles(options);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load fuel & expenses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totalOperational = useMemo(() => {
    const fuel = fuelLogs.reduce((s, i) => s + Number(i.cost || 0), 0);
    const maint = expenses
      .filter((e) => e.category === 'MAINTENANCE' || e.category === 'FUEL')
      .reduce((s, i) => s + Number(i.amount || 0), 0);
    const other = expenses
      .filter((e) => e.category !== 'MAINTENANCE' && e.category !== 'FUEL')
      .reduce((s, i) => s + Number(i.amount || 0), 0);
    return Math.round(fuel + maint + other);
  }, [fuelLogs, expenses]);

  const onFuel = async (values) => {
    try {
      await fuelApi.createFuelLog(values);
      toast.success('Fuel logged');
      fuelForm.reset();
      setMode(null);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    }
  };

  const onExpense = async (values) => {
    try {
      await expenseApi.createExpense({ ...values, vehicleId: values.vehicleId || null });
      toast.success('Expense added');
      expenseForm.reset();
      setMode(null);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Fuel & Expense Ledger"
        subtitle="Fuel operations, tolls, and operational cost roll-up"
        actions={
          <div className={styles.actions}>
            <button type="button" className={styles.accentBtn} onClick={() => setMode(mode === 'fuel' ? null : 'fuel')}>
              <FiPlus /> Log Fuel
            </button>
            <button
              type="button"
              className={styles.accentBtn}
              onClick={() => setMode(mode === 'expense' ? null : 'expense')}
            >
              <FiPlus /> Add Expense
            </button>
          </div>
        }
      />

      {mode === 'fuel' ? (
        <form className={styles.card} onSubmit={fuelForm.handleSubmit(onFuel)}>
          <div className={styles.grid}>
            <label>
              <span>Vehicle</span>
              <select {...fuelForm.register('vehicleId')}>
                <option value="">Select</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Liters</span>
              <input type="number" step="0.1" {...fuelForm.register('liters')} />
            </label>
            <label>
              <span>Fuel Cost</span>
              <input type="number" step="0.01" {...fuelForm.register('cost')} />
            </label>
            <label>
              <span>Date</span>
              <input type="date" {...fuelForm.register('date')} />
            </label>
          </div>
          <button type="submit" className={styles.accentBtn}>
            Save Fuel Log
          </button>
        </form>
      ) : null}

      {mode === 'expense' ? (
        <form className={styles.card} onSubmit={expenseForm.handleSubmit(onExpense)}>
          <div className={styles.grid}>
            <label>
              <span>Category</span>
              <select {...expenseForm.register('category')}>
                <option value="TOLL">Toll</option>
                <option value="OTHER">Other</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="FUEL">Fuel</option>
              </select>
            </label>
            <label>
              <span>Amount</span>
              <input type="number" step="0.01" {...expenseForm.register('amount')} />
            </label>
            <label>
              <span>Vehicle</span>
              <select {...expenseForm.register('vehicleId')}>
                <option value="">Optional</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Date</span>
              <input type="date" {...expenseForm.register('date')} />
            </label>
            <label className={styles.full}>
              <span>Description</span>
              <input {...expenseForm.register('description')} />
            </label>
          </div>
          <button type="submit" className={styles.accentBtn}>
            Save Expense
          </button>
        </form>
      ) : null}

      <div className={styles.split}>
        <section className={styles.card}>
          <h2>Fuel Logs</h2>
          {loading ? (
            <p className={styles.muted}>Loading…</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Date</th>
                    <th>Liters</th>
                    <th>Fuel Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {fuelLogs.map((row) => (
                    <tr key={row.id}>
                      <td>{row.vehicle?.registrationNumber}</td>
                      <td>{new Date(row.date).toLocaleDateString()}</td>
                      <td>{row.liters} L</td>
                      <td>{Number(row.cost).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={styles.card}>
          <h2>Other Expenses (Toll / Misc)</h2>
          {loading ? (
            <p className={styles.muted}>Loading…</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((row) => (
                    <tr key={row.id}>
                      <td>{row.vehicle?.registrationNumber || '—'}</td>
                      <td>
                        <StatusBadge status={row.category} />
                      </td>
                      <td>{row.description}</td>
                      <td>{Number(row.amount).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <footer className={styles.totalBar}>
        <span>TOTAL OPERATIONAL COST (AUTO) = FUEL + MAINT + OTHER</span>
        <strong>{totalOperational.toLocaleString('en-IN')}</strong>
      </footer>
    </div>
  );
};

export default FuelExpenses;
