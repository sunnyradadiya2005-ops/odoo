import {
  FiCheckCircle,
  FiTruck,
  FiTool,
  FiSlash,
  FiClock,
  FiAlertTriangle,
  FiPauseCircle,
  FiSend,
  FiXCircle,
  FiCircle,
} from 'react-icons/fi';
import styles from './StatusBadge.module.css';

const META = {
  AVAILABLE: { tone: 'success', icon: FiCheckCircle, label: 'Available' },
  ON_TRIP: { tone: 'info', icon: FiTruck, label: 'On Trip' },
  IN_SHOP: { tone: 'warning', icon: FiTool, label: 'In Shop' },
  RETIRED: { tone: 'danger', icon: FiSlash, label: 'Retired' },
  OFF_DUTY: { tone: 'muted', icon: FiPauseCircle, label: 'Off Duty' },
  SUSPENDED: { tone: 'warning', icon: FiAlertTriangle, label: 'Suspended' },
  DRAFT: { tone: 'muted', icon: FiCircle, label: 'Draft' },
  DISPATCHED: { tone: 'info', icon: FiSend, label: 'Dispatched' },
  COMPLETED: { tone: 'success', icon: FiCheckCircle, label: 'Completed' },
  CANCELLED: { tone: 'danger', icon: FiXCircle, label: 'Cancelled' },
  OPEN: { tone: 'warning', icon: FiClock, label: 'Open' },
  CLOSED: { tone: 'success', icon: FiCheckCircle, label: 'Closed' },
  FUEL: { tone: 'info', icon: FiCircle, label: 'Fuel' },
  MAINTENANCE: { tone: 'warning', icon: FiTool, label: 'Maintenance' },
  TOLL: { tone: 'muted', icon: FiCircle, label: 'Toll' },
  OTHER: { tone: 'muted', icon: FiCircle, label: 'Other' },
};

const formatLabel = (value = '') =>
  String(value)
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

const StatusBadge = ({ status }) => {
  const meta = META[status] || { tone: 'muted', icon: FiCircle, label: formatLabel(status) };
  const Icon = meta.icon;

  return (
    <span className={`${styles.badge} ${styles[meta.tone]}`}>
      <Icon aria-hidden="true" />
      {meta.label}
    </span>
  );
};

export default StatusBadge;
