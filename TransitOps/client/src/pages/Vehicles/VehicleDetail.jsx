import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiEdit2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import * as vehicleApi from '../../services/vehicleService';
import { formatCurrency, formatNumber } from '../../utils/vehicleConstants';
import styles from './Vehicles.module.css';

const VehicleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await vehicleApi.getVehicle(id);
        setVehicle(data);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Vehicle not found');
        navigate('/vehicles');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  if (loading) return <div className={styles.loading}>Loading vehicle…</div>;
  if (!vehicle) return null;

  return (
    <div className={styles.page}>
      <PageHeader
        title={vehicle.vehicleName}
        subtitle={vehicle.registrationNumber}
        actions={
          <>
            <Link to="/vehicles" className={styles.ghostBtn}>
              <FiArrowLeft /> Back
            </Link>
            <Link to={`/vehicles/${vehicle.id}/edit`} className={styles.primaryBtn}>
              <FiEdit2 /> Edit
            </Link>
          </>
        }
      />

      <div className={styles.detailGrid}>
        <section className={styles.detailCard}>
          <h2>Overview</h2>
          <dl className={styles.dl}>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={vehicle.status} />
              </dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{vehicle.vehicleType}</dd>
            </div>
            <div>
              <dt>Model</dt>
              <dd>{vehicle.vehicleModel}</dd>
            </div>
            <div>
              <dt>Region</dt>
              <dd>{vehicle.region}</dd>
            </div>
            <div>
              <dt>Capacity</dt>
              <dd>{formatNumber(vehicle.capacity)} kg</dd>
            </div>
            <div>
              <dt>Odometer</dt>
              <dd>{formatNumber(vehicle.odometer)} km</dd>
            </div>
            <div>
              <dt>Acquisition Cost</dt>
              <dd>{formatCurrency(vehicle.acquisitionCost)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{new Date(vehicle.createdAt).toLocaleString()}</dd>
            </div>
          </dl>
        </section>

        <section className={styles.detailCard}>
          <h2>Recent Trips</h2>
          {vehicle.trips?.length ? (
            <ul className={styles.miniList}>
              {vehicle.trips.map((trip) => (
                <li key={trip.id}>
                  <strong>
                    {trip.source} → {trip.destination}
                  </strong>
                  <span>
                    <StatusBadge status={trip.status} /> {trip.driver?.name || '—'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>No trips yet.</p>
          )}
        </section>

        <section className={styles.detailCard}>
          <h2>Recent Maintenance</h2>
          {vehicle.maintenance?.length ? (
            <ul className={styles.miniList}>
              {vehicle.maintenance.map((item) => (
                <li key={item.id}>
                  <strong>{item.maintenanceType}</strong>
                  <span>
                    <StatusBadge status={item.status} /> {formatCurrency(item.cost)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.muted}>No maintenance records.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default VehicleDetail;
