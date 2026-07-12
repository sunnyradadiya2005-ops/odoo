import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEdit2, FiEye, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';
import * as tripApi from '../../services/tripService';
import { TRIP_STATUSES, formatDateTime, formatKm } from '../../utils/tripConstants';
import styles from './Trips.module.css';

const Trips = () => {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const canManage = hasRole('ADMIN', 'FLEET_MANAGER');

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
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

      const result = await tripApi.getTrips(params);
      setItems(result.items);
      setMeta(result.meta);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load trips');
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

  const handleDelete = async (trip) => {
    if (!window.confirm(`Delete draft trip ${trip.source} → ${trip.destination}?`)) return;
    try {
      await tripApi.deleteTrip(trip.id);
      toast.success('Draft trip deleted');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Dispatch Center"
        subtitle={
          user?.role === 'DRIVER'
            ? 'Your assigned transport operations and completion workflow'
            : 'Draft → Dispatch → Complete / Cancel · resource allocation workflow'
        }
        actions={
          canManage ? (
            <Link to="/trips/new" className={styles.primaryBtn}>
              <FiPlus /> Create Trip
            </Link>
          ) : null
        }
      />

      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <FiSearch aria-hidden="true" />
          <input
            type="search"
            placeholder="Search route, vehicle, driver…"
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
          {TRIP_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={`${filters.sortBy}:${filters.sortOrder}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(':');
            setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }));
          }}
          aria-label="Sort trips"
        >
          <option value="createdAt:desc">Newest</option>
          <option value="dispatchDate:desc">Dispatch date</option>
          <option value="plannedDistance:desc">Distance high–low</option>
        </select>
      </div>

      <div className={styles.tableCard}>
        {loading ? (
          <div className={styles.loading}>Loading trips…</div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No trips found"
            message={
              canManage
                ? 'Create a draft trip to start the dispatch workflow.'
                : 'No trips are assigned to you yet.'
            }
            action={
              canManage ? (
                <Link to="/trips/new" className={styles.primaryBtn}>
                  <FiPlus /> Create Trip
                </Link>
              ) : null
            }
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Vehicle</th>
                  <th>Driver</th>
                  <th>Cargo</th>
                  <th>Distance</th>
                  <th>Dispatched</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((trip) => (
                  <tr key={trip.id}>
                    <td>
                      <button
                        type="button"
                        className={styles.linkish}
                        onClick={() => navigate(`/trips/${trip.id}`)}
                      >
                        {trip.source} → {trip.destination}
                      </button>
                    </td>
                    <td>{trip.vehicle?.registrationNumber || '—'}</td>
                    <td>{trip.driver?.name || '—'}</td>
                    <td>{trip.cargoWeight} kg</td>
                    <td>{formatKm(trip.plannedDistance)}</td>
                    <td>{formatDateTime(trip.dispatchDate)}</td>
                    <td>
                      <StatusBadge status={trip.status} />
                    </td>
                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          title="View"
                          onClick={() => navigate(`/trips/${trip.id}`)}
                        >
                          <FiEye />
                        </button>
                        {canManage && trip.status === 'DRAFT' ? (
                          <>
                            <button
                              type="button"
                              title="Edit"
                              onClick={() => navigate(`/trips/${trip.id}/edit`)}
                            >
                              <FiEdit2 />
                            </button>
                            <button
                              type="button"
                              title="Delete"
                              className={styles.danger}
                              onClick={() => handleDelete(trip)}
                            >
                              <FiTrash2 />
                            </button>
                          </>
                        ) : null}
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
              Page {meta.page} of {meta.totalPages} · {meta.total} trips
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

export default Trips;
