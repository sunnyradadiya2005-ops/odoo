import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiAlertTriangle, FiEdit2, FiEye, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import * as driverApi from '../../services/driverService';
import { DRIVER_STATUSES, daysUntilExpiry, formatDate } from '../../utils/driverConstants';
import styles from './Drivers.module.css';

const Drivers = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    licenseExpired: '',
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
      if (filters.licenseExpired) params.licenseExpired = filters.licenseExpired;

      const result = await driverApi.getDrivers(params);
      setItems(result.items);
      setMeta(result.meta);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load drivers');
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

  const handleDelete = async (driver) => {
    const confirmed = window.confirm(
      `Remove driver ${driver.name}? Drivers with trip history are suspended instead of deleted.`
    );
    if (!confirmed) return;

    try {
      const result = await driverApi.deleteDriver(driver.id);
      toast.success(result.message || 'Driver removed');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Driver Registry"
        subtitle="License compliance, safety scores, and duty allocation"
        actions={
          <Link to="/drivers/new" className={styles.primaryBtn}>
            <FiPlus /> Add Driver
          </Link>
        }
      />

      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <FiSearch aria-hidden="true" />
          <input
            type="search"
            placeholder="Search name, license, phone…"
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
          {DRIVER_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={filters.licenseExpired}
          onChange={(e) => onFilterChange('licenseExpired', e.target.value)}
          aria-label="Filter by license expiry"
        >
          <option value="">All licenses</option>
          <option value="false">Valid license</option>
          <option value="true">Expired license</option>
        </select>

        <select
          value={`${filters.sortBy}:${filters.sortOrder}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(':');
            setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }));
          }}
          aria-label="Sort drivers"
        >
          <option value="createdAt:desc">Newest</option>
          <option value="name:asc">Name A–Z</option>
          <option value="licenseExpiry:asc">Expiry soonest</option>
          <option value="safetyScore:desc">Safety high–low</option>
        </select>
      </div>

      <p className={styles.ruleNote}>
        Rule: Expired license or Suspended status → blocked from trip assignment
      </p>

      <div className={styles.tableCard}>
        {loading ? (
          <div className={styles.loading}>Loading drivers…</div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No drivers found"
            message="Add a driver or adjust your filters."
            action={
              <Link to="/drivers/new" className={styles.primaryBtn}>
                <FiPlus /> Add Driver
              </Link>
            }
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>License</th>
                  <th>Category</th>
                  <th>Expiry</th>
                  <th>Phone</th>
                  <th>Safety</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((driver) => {
                  const days = daysUntilExpiry(driver.licenseExpiry);
                  const expiringSoon = !driver.licenseExpired && days <= 7;

                  return (
                    <tr key={driver.id}>
                      <td>
                        <button
                          type="button"
                          className={styles.linkish}
                          onClick={() => navigate(`/drivers/${driver.id}`)}
                        >
                          {driver.name}
                        </button>
                      </td>
                      <td>{driver.licenseNumber}</td>
                      <td>{driver.licenseCategory}</td>
                      <td>
                        <div className={styles.expiryCell}>
                          <span>{formatDate(driver.licenseExpiry)}</span>
                          {driver.licenseExpired ? (
                            <span className={styles.expiredTag}>
                              <FiAlertTriangle /> Expired
                            </span>
                          ) : null}
                          {expiringSoon ? (
                            <span className={styles.warnTag}>{days}d left</span>
                          ) : null}
                        </div>
                      </td>
                      <td>{driver.phone}</td>
                      <td>
                        <span className={styles.score}>{driver.safetyScore}</span>
                      </td>
                      <td>
                        <StatusBadge status={driver.status} />
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            title="View"
                            onClick={() => navigate(`/drivers/${driver.id}`)}
                          >
                            <FiEye />
                          </button>
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => navigate(`/drivers/${driver.id}/edit`)}
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            className={styles.danger}
                            onClick={() => handleDelete(driver)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
              Page {meta.page} of {meta.totalPages} · {meta.total} drivers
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

export default Drivers;
