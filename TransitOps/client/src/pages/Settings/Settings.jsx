import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import * as userApi from '../../services/userService';
import styles from './Settings.module.css';

const RBAC_MATRIX = [
  { role: 'Admin', fleet: 'Full', drivers: 'Full', trips: 'Full', fuel: 'Full', analytics: 'Full', users: 'Full' },
  { role: 'Fleet Manager', fleet: '✓', drivers: 'View', trips: '✓', fuel: '—', analytics: '✓', users: '—' },
  { role: 'Dispatcher', fleet: 'View', drivers: '—', trips: '✓', fuel: '—', analytics: '—', users: '—' },
  { role: 'Safety Officer', fleet: '—', drivers: '✓', trips: 'View', fuel: '—', analytics: '—', users: '—' },
  { role: 'Financial Analyst', fleet: 'View', drivers: '—', trips: '—', fuel: '✓', analytics: '✓', users: '—' },
  { role: 'Driver', fleet: '—', drivers: 'Own', trips: 'Own', fuel: '—', analytics: '—', users: '—' },
];

const Settings = () => {
  const { user, hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');
  const [depot, setDepot] = useState('Gandhinagar Depot GJ4');
  const [currency, setCurrency] = useState('INR (Rs)');
  const [distanceUnit, setDistanceUnit] = useState('Kilometers');
  const [maxLoginAttempts, setMaxLoginAttempts] = useState(5);
  const [lockoutMinutes, setLockoutMinutes] = useState(30);
  const [savingSecurity, setSavingSecurity] = useState(false);

  useEffect(() => {
    const local = localStorage.getItem('transitops_settings');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (parsed.depot) setDepot(parsed.depot);
        if (parsed.currency) setCurrency(parsed.currency);
        if (parsed.distanceUnit) setDistanceUnit(parsed.distanceUnit);
      } catch {
        /* ignore */
      }
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return undefined;
    userApi
      .getSecurityConfig()
      .then((config) => {
        setMaxLoginAttempts(config.maxLoginAttempts);
        setLockoutMinutes(config.lockoutMinutes);
      })
      .catch(() => {});
    return undefined;
  }, [isAdmin]);

  const save = (e) => {
    e.preventDefault();
    localStorage.setItem(
      'transitops_settings',
      JSON.stringify({ depot, currency, distanceUnit })
    );
    toast.success('Settings saved locally');
  };

  const saveSecurity = async (e) => {
    e.preventDefault();
    setSavingSecurity(true);
    try {
      const config = await userApi.updateSecurityConfig({
        maxLoginAttempts: Number(maxLoginAttempts),
        lockoutMinutes: Number(lockoutMinutes),
      });
      setMaxLoginAttempts(config.maxLoginAttempts);
      setLockoutMinutes(config.lockoutMinutes);
      toast.success('Login security policy updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update security policy');
    } finally {
      setSavingSecurity(false);
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="System Settings"
        subtitle={`Signed in as ${user?.name} · RBAC & compliance controls`}
      />

      <div className={styles.grid}>
        <form className={styles.card} onSubmit={save}>
          <h2>General</h2>
          <label>
            <span>Depot Name</span>
            <input value={depot} onChange={(e) => setDepot(e.target.value)} />
          </label>
          <label>
            <span>Currency</span>
            <input value={currency} onChange={(e) => setCurrency(e.target.value)} />
          </label>
          <label>
            <span>Distance Unit</span>
            <input value={distanceUnit} onChange={(e) => setDistanceUnit(e.target.value)} />
          </label>
          <button type="submit" className={styles.saveBtn}>
            Save changes
          </button>
        </form>

        <section className={styles.card}>
          <h2>Role-Based Access (RBAC)</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Fleet</th>
                  <th>Drivers</th>
                  <th>Trips</th>
                  <th>Fuel/Exp.</th>
                  <th>Analytics</th>
                  <th>Users</th>
                </tr>
              </thead>
              <tbody>
                {RBAC_MATRIX.map((row) => (
                  <tr key={row.role}>
                    <td>{row.role}</td>
                    <td>{row.fleet}</td>
                    <td>{row.drivers}</td>
                    <td>{row.trips}</td>
                    <td>{row.fuel}</td>
                    <td>{row.analytics}</td>
                    <td>{row.users}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={styles.note}>
            Admin has full access to every module, all credentials (including drivers), and the
            login lockout policy.
            {isAdmin ? (
              <>
                {' '}
                Manage accounts in <Link to="/users">Credential & Access Control</Link>.
              </>
            ) : null}
          </p>
        </section>
      </div>

      {isAdmin ? (
        <form className={styles.card} onSubmit={saveSecurity} style={{ marginTop: '1rem' }}>
          <h2>Login Security Policy</h2>
          <p className={styles.note}>
            Controls the failed-attempt lockout used on Sign In. Locked accounts can be unlocked by
            Admin under Credentials.
          </p>
          <div className={styles.securityGrid}>
            <label>
              <span>Max failed attempts</span>
              <input
                type="number"
                min={1}
                max={20}
                value={maxLoginAttempts}
                onChange={(e) => setMaxLoginAttempts(e.target.value)}
              />
            </label>
            <label>
              <span>Lockout duration (minutes)</span>
              <input
                type="number"
                min={1}
                max={1440}
                value={lockoutMinutes}
                onChange={(e) => setLockoutMinutes(e.target.value)}
              />
            </label>
          </div>
          <button type="submit" className={styles.saveBtn} disabled={savingSecurity}>
            {savingSecurity ? 'Saving…' : 'Save security policy'}
          </button>
        </form>
      ) : null}
    </div>
  );
};

export default Settings;
