import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEdit2, FiEye, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import * as maintenanceApi from '../../services/maintenanceService';
import {
  MAINTENANCE_STATUSES,
  MAINTENANCE_TYPES,
  formatCurrency,
  formatDate,
} from '../../utils/maintenanceConstants';
import styles from './Maintenance.module.css';

const Maintenance = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    maintenanceType: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: filters.page,
        limit: meta.limit,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.maintenanceType) params.maintenanceType = filters.maintenanceType;

      const result = await maintenanceApi.getMaintenanceList(params);
      setItems(result.items);
      setMeta(result.meta);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load maintenance');
    } finally {
      setLoading(false);
    }
  }, [filters, meta.limit]);

  useEffect(() => {
    load();
  }, [load]);

  const onFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleDelete = async (record) => {
    if (!window.confirm('Delete this maintenance record?')) return;
    try {
      await maintenanceApi.deleteMaintenance(record.id);
      toast.success('Maintenance record deleted');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Maintenance Management"
        subtitle="Open jobs move assets In Shop; closing restores Available status"
        actions={
          <Link to="/maintenance/new" className={styles.primaryBtn}>
            <FiPlus /> Open Maintenance
          </Link>
        }
      />

      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <FiSearch aria-hidden="true" />
          <input
            type="search"
            placeholder="Search vehicle or description…"
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {MAINTENANCE_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={filters.maintenanceType}
          onChange={(e) => onFilterChange('maintenanceType', e.target.value)}
          aria-label="Filter by type"
        >
          <option value="">All types</option>
          {MAINTENANCE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>

        <select
          value={`${filters.sortBy}:${filters.sortOrder}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(':');
            setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }));
          }}
          aria-label="Sort maintenance"
        >
          <option value="createdAt:desc">Newest</option>
          <option value="cost:desc">Cost high–low</option>
          <option value="startDate:desc">Start date</option>
        </select>
      </div>

      <div className={styles.tableCard}>
        {loading ? (
          <div className={styles.loading}>Loading maintenance…</div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No maintenance records"
            message="Open a maintenance job to move a vehicle into the shop."
            action={
              <Link to="/maintenance/new" className={styles.primaryBtn}>
                <FiPlus /> Open Maintenance
              </Link>
            }
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Cost</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <button
                        type="button"
                        className={styles.linkish}
                        onClick={() => navigate(`/maintenance/${item.id}`)}
                      >
                        {item.vehicle?.registrationNumber}
                      </button>
                      <div className={styles.sub}>{item.vehicle?.vehicleName}</div>
                    </td>
                    <td>{item.maintenanceType}</td>
                    <td className={styles.desc}>{item.description}</td>
                    <td>{formatCurrency(item.cost)}</td>
                    <td>{formatDate(item.startDate)}</td>
                    <td>{formatDate(item.endDate)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          title="View"
                          onClick={() => navigate(`/maintenance/${item.id}`)}
                        >
                          <FiEye />
                        </button>
                        {item.status === 'OPEN' ? (
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => navigate(`/maintenance/${item.id}/edit`)}
                          >
                            <FiEdit2 />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          title="Delete"
                          className={styles.danger}
                          onClick={() => handleDelete(item)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta.totalPages > 1 ? (
          <div className={styles.pagination}>
            <button
              type="button"
              disabled={meta.page <= 1}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
            >
              Previous
            </button>
            <span>
              Page {meta.page} of {meta.totalPages} · {meta.total} records
            </span>
            <button
              type="button"
              disabled={meta.page >= meta.totalPages}
              onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
            >
              Next
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Maintenance;
