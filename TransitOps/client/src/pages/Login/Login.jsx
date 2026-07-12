import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { getHomePathForRole } from '../../utils/navigation';
import styles from './Login.module.css';

const schema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().min(6, 'Minimum 6 characters').required('Password is required'),
  remember: yup.boolean(),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || null;
  const [authError, setAuthError] = useState('');
  const [locked, setLocked] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      email: 'raven.k@transitops.in',
      password: '',
      remember: true,
    },
  });

  const onSubmit = async (values) => {
    setAuthError('');

    try {
      const user = await login({ email: values.email, password: values.password });
      if (values.remember) {
        localStorage.setItem('transitops_remember', '1');
      }
      setLocked(false);
      navigate(from || getHomePathForRole(user.role), { replace: true });
    } catch (error) {
      const payload = error.response?.data;
      const data = payload?.data || {};
      const isLocked = Boolean(data.locked) || error.response?.status === 423;
      setLocked(isLocked);

      let message = payload?.message || 'Invalid credentials.';
      if (isLocked) {
        message = `Invalid credentials. Account locked after ${data.maxLoginAttempts || 5} failed attempts. Contact an administrator.`;
      } else if (typeof data.remainingAttempts === 'number') {
        message = `${message} ${data.remainingAttempts} attempt${data.remainingAttempts === 1 ? '' : 's'} remaining.`;
      }

      setAuthError(message);
      toast.error(message);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <aside className={styles.brandPane}>
          <div className={styles.brandTop}>
            <div className={styles.logoMark} aria-hidden="true">
              TO
            </div>
            <h1>TransitOps</h1>
            <p>Smart Transport Operations Platform</p>
          </div>

          <div className={styles.roleBlock}>
            <p className={styles.roleIntro}>One login, role-scoped access:</p>
            <ul>
              <li>Admin (full control)</li>
              <li>Fleet Manager / Dispatcher</li>
              <li>Safety Officer</li>
              <li>Financial Analyst / Driver</li>
            </ul>
          </div>

          <p className={styles.copyright}>TRANSITOPS © 2026 · RBAC EN.4.1</p>
        </aside>

        <main className={styles.formPane}>
          <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
            <h2>Sign in to your account</h2>
            <p className={styles.subtitle}>Enter your credentials to continue</p>

            {authError ? (
              <div className={styles.errorBanner} role="alert">
                <span aria-hidden="true">✕</span>
                <p>{authError}</p>
              </div>
            ) : null}

            <label className={styles.field}>
              <span>EMAIL</span>
              <input type="email" autoComplete="email" {...register('email')} />
              {errors.email && <em>{errors.email.message}</em>}
            </label>

            <label className={styles.field}>
              <span>PASSWORD</span>
              <input type="password" autoComplete="current-password" {...register('password')} />
              {errors.password && <em>{errors.password.message}</em>}
            </label>

            <div className={styles.row}>
              <label className={styles.remember}>
                <input type="checkbox" {...register('remember')} />
                Remember me
              </label>
              <button
                type="button"
                className={styles.forgot}
                onClick={() => toast.info('Contact your Admin to reset password or unlock your account')}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className={styles.submit} disabled={isSubmitting || locked}>
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </button>

            <div className={styles.scopeNote}>
              <p>Access is scoped by role after login:</p>
              <ul>
                <li>Admin → Full access, credentials, lockout control</li>
                <li>Fleet Manager → Fleet, Maintenance, Trips</li>
                <li>Safety Officer → Drivers, Compliance</li>
                <li>Financial Analyst → Fuel &amp; Expenses, Analytics</li>
              </ul>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default Login;
