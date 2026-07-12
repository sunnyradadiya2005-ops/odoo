import { Link } from 'react-router-dom';
import styles from './NotFound.module.css';

const NotFound = () => {
  return (
    <div className={styles.page}>
      <h1>404</h1>
      <p>Page not found</p>
      <Link to="/dashboard">Back to dashboard</Link>
    </div>
  );
};

export default NotFound;
