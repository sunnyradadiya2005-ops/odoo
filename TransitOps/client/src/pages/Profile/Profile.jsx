import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../utils/roles';
import styles from './Profile.module.css';

const Profile = () => {
  const { user, logout } = useAuth();

  return (
    <div className={styles.page}>
      <h1>My Profile</h1>
      <div className={styles.card}>
        <dl className={styles.grid}>
          <div>
            <dt>Name</dt>
            <dd>{user?.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user?.email}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{ROLE_LABELS[user?.role] || user?.role}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{user?.phone || '—'}</dd>
          </div>
        </dl>
        <button type="button" className={styles.logout} onClick={logout}>
          Sign out
        </button>
      </div>
    </div>
  );
};

export default Profile;
