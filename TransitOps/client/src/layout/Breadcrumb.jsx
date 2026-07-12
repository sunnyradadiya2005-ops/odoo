import { Link, useLocation } from 'react-router-dom';
import styles from './Breadcrumb.module.css';

const LABELS = {
  dashboard: 'Operational Dashboard',
  vehicles: 'Fleet Assets',
  new: 'New',
  edit: 'Edit',
  drivers: 'Driver Registry',
  trips: 'Dispatch Center',
  maintenance: 'Maintenance Management',
  fuel: 'Fuel Operations',
  expenses: 'Expense Ledger',
  'fuel-expenses': 'Fuel & Expense Ledger',
  reports: 'Business Intelligence',
  users: 'User Administration',
  settings: 'System Settings',
  profile: 'My Profile',
};

const Breadcrumb = () => {
  const { pathname } = useLocation();
  const parts = pathname.split('/').filter(Boolean);

  if (parts.length === 0) return null;

  return (
    <nav className={styles.crumb} aria-label="Breadcrumb">
      <Link to="/dashboard">Home</Link>
      {parts.map((part, index) => {
        const href = '/' + parts.slice(0, index + 1).join('/');
        const isLast = index === parts.length - 1;
        const label = LABELS[part] || part;

        return (
          <span key={href} className={styles.item}>
            <span className={styles.sep}>/</span>
            {isLast ? <span aria-current="page">{label}</span> : <Link to={href}>{label}</Link>}
          </span>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
