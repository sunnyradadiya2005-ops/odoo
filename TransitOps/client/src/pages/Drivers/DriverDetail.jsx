import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiAlertTriangle, FiArrowLeft, FiEdit2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import * as driverApi from '../../services/driverService';
import { daysUntilExpiry, formatDate } from '../../utils/driverConstants';
import styles from './Drivers.module.css';

const DriverDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await driverApi.getDriver(id);
        setDriver(data);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Driver not found');
        navigate('/drivers');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  if (loading) return <div className={styles.loading}>Loading driver…</div>;
  if (!driver) return null;

  const days = daysUntilExpiry(driver.licenseExpiry);

  return (
    <div className={styles.page}>
      <PageHeader
        title={driver.name}
        subtitle={driver.licenseNumber}
        actions={
          <>
            <Link to="/drivers" className={styles.ghostBtn}>
              <FiArrowLeft /> Back
            </Link>
            <Link to={`/drivers/${driver.id}/edit`} className={styles.primaryBtn}>
              <FiEdit2 /> Edit
            </Link>
          </>
        }
      />

      {driver.licenseExpired ? (
        <div className={styles.alertDanger}>
          <FiAlertTriangle /> License expired on {formatDate(driver.licenseExpiry)}. Dispatch is
          blocked.
        </div>
      ) : days <= 7 ? (
        <div className={styles.alertWarn}>
          <FiAlertTriangle /> License expires in {days} day(s) ({formatDate(driver.licenseExpiry)}).
        </div>
      ) : null}

      <div className={styles.detailGrid}>
        <section className={styles.detailCard}>
          <h2>Overview</h2>
          <dl className={styles.dl}>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={driver.status} />
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{driver.phone}</dd>
            </div>
            <div>
              <dt>License Category</dt>
              <dd>{driver.licenseCategory}</dd>
            </div>
            <div>
              <dt>License Expiry</dt>
              <dd>{formatDate(driver.licenseExpiry)}</dd>
            </div>
            <div>
              <dt>Safety Score</dt>
              <dd>{driver.safetyScore}</dd>
            </div>
            <div>
              <dt>Linked User</dt>
              <dd>{driver.user?.email || 'Not linked'}</dd>
            </div>
          </dl>
        </section>

        <section className={styles.detailCard}>
          <h2>Recent Trips</h2>
          {driver.trips?.length ? (
            <ul className={styles.miniList}>
              {driver.trips.map((trip) => (
                <li key={trip.id}>
                  <strong>
                    {trip.source} → {trip.destination}
                  </strong>
                  <span>
                    <StatusBadge status={trip.status} />{' '}
                    {trip.vehicle?.registrationNumber || '—'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>No trips yet.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default DriverDetail;
