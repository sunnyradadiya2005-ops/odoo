import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FiKey, FiPlus, FiUnlock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import * as userApi from '../../services/userService';
import { getDrivers } from '../../services/driverService';
import { ROLE_LABELS } from '../../utils/roles';
import styles from './Users.module.css';

const schema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email().required('Email is required'),
  password: yup.string().min(8).required('Password is required'),
  role: yup.string().required(),
  phone: yup.string().nullable(),
  driverId: yup.string().nullable(),
});

const Users = () => {
  const [items, setItems] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { name: '', email: '', password: '', role: 'DRIVER', phone: '', driverId: '' },
  });

  const selectedRole = watch('role');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [usersResult, driversResult] = await Promise.all([
        userApi.getUsers({ limit: 100 }),
        getDrivers({ limit: 100 }),
      ]);
      setItems(usersResult.items);
      setDrivers(driversResult.items || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onSubmit = async (values) => {
    try {
      await userApi.createUser({
        ...values,
        driverId: values.role === 'DRIVER' && values.driverId ? values.driverId : null,
      });
      toast.success('Credential created');
      reset();
      setShowForm(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Create failed');
    }
  };

  const toggleActive = async (user) => {
    try {
      await userApi.updateUser(user.id, { isActive: !user.isActive });
      toast.success(user.isActive ? 'User deactivated' : 'User activated');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const unlock = async (user) => {
    try {
      await userApi.unlockUser(user.id);
      toast.success(`Unlocked ${user.email}`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unlock failed');
    }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    try {
      await userApi.resetUserPassword(resetTarget.id, newPassword);
      toast.success(`Password reset for ${resetTarget.email}`);
      setResetTarget(null);
      setNewPassword('');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Credential & Access Control"
        subtitle="Admin full control · user credentials, driver logins, lockouts, and RBAC roles"
        actions={
          <button type="button" className={styles.primaryBtn} onClick={() => setShowForm((v) => !v)}>
            <FiPlus /> {showForm ? 'Close' : 'Add Credential'}
          </button>
        }
      />

      {showForm ? (
        <form className={styles.card} onSubmit={handleSubmit(onSubmit)} noValidate>
          <h3 className={styles.cardTitle}>Create login credential</h3>
          <div className={styles.grid}>
            <label>
              <span>Name *</span>
              <input {...register('name')} />
              {errors.name && <em>{errors.name.message}</em>}
            </label>
            <label>
              <span>Email *</span>
              <input type="email" {...register('email')} />
              {errors.email && <em>{errors.email.message}</em>}
            </label>
            <label>
              <span>Password *</span>
              <input type="password" {...register('password')} />
              {errors.password && <em>{errors.password.message}</em>}
            </label>
            <label>
              <span>Role *</span>
              <select {...register('role')}>
                {Object.keys(ROLE_LABELS).map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Phone</span>
              <input {...register('phone')} />
            </label>
            {selectedRole === 'DRIVER' ? (
              <label>
                <span>Link Driver Profile</span>
                <select {...register('driverId')}>
                  <option value="">Unlinked</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {d.licenseNumber}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
          <div className={styles.actions}>
            <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Create Credential'}
            </button>
          </div>
        </form>
      ) : null}

      {resetTarget ? (
        <form className={styles.card} onSubmit={submitReset}>
          <h3 className={styles.cardTitle}>Reset password · {resetTarget.email}</h3>
          <div className={styles.grid}>
            <label>
              <span>New password *</span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </label>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.ghostBtn} onClick={() => setResetTarget(null)}>
              Cancel
            </button>
            <button type="submit" className={styles.primaryBtn}>
              <FiKey /> Save new password
            </button>
          </div>
        </form>
      ) : null}

      <div className={styles.card}>
        {loading ? (
          <div className={styles.muted}>Loading credentials…</div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Driver Link</th>
                  <th>Status</th>
                  <th>Login Lock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{ROLE_LABELS[user.role] || user.role}</td>
                    <td>{user.driver?.name || '—'}</td>
                    <td>
                      <StatusBadge status={user.isActive ? 'AVAILABLE' : 'SUSPENDED'} />
                    </td>
                    <td>
                      {user.isLocked ? (
                        <span className={styles.lockBadge}>
                          Locked · {user.failedLoginAttempts} fails
                        </span>
                      ) : (
                        <span className={styles.okBadge}>
                          Open · {user.failedLoginAttempts || 0} fails
                        </span>
                      )}
                    </td>
                    <td>
                      <div className={styles.rowActions}>
                        {user.isLocked ? (
                          <button type="button" className={styles.ghostBtn} onClick={() => unlock(user)}>
                            <FiUnlock /> Unlock
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className={styles.ghostBtn}
                          onClick={() => {
                            setResetTarget(user);
                            setNewPassword('');
                          }}
                        >
                          <FiKey /> Reset
                        </button>
                        <button type="button" className={styles.ghostBtn} onClick={() => toggleActive(user)}>
                          {user.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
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

export default Users;
