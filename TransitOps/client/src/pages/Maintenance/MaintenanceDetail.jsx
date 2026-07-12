import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle, FiEdit2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import * as maintenanceApi from '../../services/maintenanceService';
import { formatCurrency, formatDate } from '../../utils/maintenanceConstants';
import styles from './Maintenance.module.css';

const MaintenanceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await maintenanceApi.getMaintenance(id);
      setRecord(data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Record not found');
      navigate('/maintenance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleClose = async () => {
    if (!window.confirm('Close this maintenance job and release the vehicle if possible?')) {
      return;
    }
    setBusy(true);
    try {
      await maintenanceApi.closeMaintenance(id);
      toast.success('Maintenance closed — vehicle set to Available if no other open jobs');
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Close failed');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!record) return null;

  return (
    <div className={styles.page}>
      <PageHeader
        title={`${record.maintenanceType} · ${record.vehicle?.registrationNumber}`}
        subtitle={record.vehicle?.vehicleName}
        actions={
          <>
            <Link to="/maintenance" className={styles.ghostBtn}>
              <FiArrowLeft /> Back
            </Link>
            {record.status === 'OPEN' ? (
              <>
                <Link to={`/maintenance/${record.id}/edit`} className={styles.ghostBtn}>
                  <FiEdit2 /> Edit
                </Link>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  disabled={busy}
                  onClick={handleClose}
                >
                  <FiCheckCircle /> Close Job
                </button>
              </>
            ) : null}
          </>
        }
      />

      <div className={styles.ruleBanner}>
        <strong>Business rule:</strong> Open → Vehicle In Shop · Close → Vehicle Available (when no
        other open jobs remain)
      </div>

      <section className={styles.detailCard}>
        <h2>Details</h2>
        <dl className={styles.dl}>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={record.status} />
            </dd>
          </div>
          <div>
            <dt>Vehicle Status</dt>
            <dd>
              <StatusBadge status={record.vehicle?.status} />
            </dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{record.maintenanceType}</dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd>{formatCurrency(record.cost)}</dd>
          </div>
          <div>
            <dt>Start Date</dt>
            <dd>{formatDate(record.startDate)}</dd>
          </div>
          <div>
            <dt>End Date</dt>
            <dd>{formatDate(record.endDate)}</dd>
          </div>
          <div className={styles.full}>
            <dt>Description</dt>
            <dd>{record.description}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
};

export default MaintenanceDetail;
