import { FiInbox } from 'react-icons/fi';
import styles from './EmptyState.module.css';

const EmptyState = ({ title, message, action = null, icon: Icon = FiInbox }) => {
  return (
    <div className={styles.wrap}>
      <div className={styles.icon} aria-hidden="true">
        <Icon />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
};

export default EmptyState;
