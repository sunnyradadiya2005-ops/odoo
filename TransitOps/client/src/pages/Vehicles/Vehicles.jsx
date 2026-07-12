import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEdit2, FiEye, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import * as vehicleApi from '../../services/vehicleService';
import { VEHICLE_STATUSES, VEHICLE_TYPES, formatCurrency, formatNumber } from '../../utils/vehicleConstants';
import styles from './Vehicles.module.css';

const Vehicles = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    vehicleType: '',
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
      if (filters.vehicleType) params.vehicleType = filters.vehicleType;

      const result = await vehicleApi.getVehicles(params);
      setItems(result.items);
      setMeta(result.meta);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load vehicles');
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

  const handleDelete = async (vehicle) => {
    const confirmed = window.confirm(
      `Delete or retire vehicle ${vehicle.registrationNumber}? Vehicles with trip history are retired instead of deleted.`
    );
    if (!confirmed) return;

    try {
      const result = await vehicleApi.deleteVehicle(vehicle.id);
      toast.success(result.message || 'Vehicle removed');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Fleet Assets"
        subtitle="Vehicle registry · unique registration · asset lifecycle status"
        actions={
          <Link to="/vehicles/new" className={styles.primaryBtn}>
            <FiPlus /> Add Vehicle
          </Link>
        }
      />

      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <FiSearch aria-hidden="true" />
          <input
            type="search"
            placeholder="Search registration, name, model, region…"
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
          {VEHICLE_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={filters.vehicleType}
          onChange={(e) => onFilterChange('vehicleType', e.target.value)}
          aria-label="Filter by type"
        >
          <option value="">All types</option>
          {VEHICLE_TYPES.map((t) => (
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
          aria-label="Sort vehicles"
        >
          <option value="createdAt:desc">Newest</option>
          <option value="createdAt:asc">Oldest</option>
          <option value="registrationNumber:asc">Registration A–Z</option>
          <option value="vehicleName:asc">Name A–Z</option>
          <option value="odometer:desc">Odometer high–low</option>
        </select>
      </div>

      <p className={styles.ruleNote}>
        Rule: Registration No. must be unique · Retired/In Shop vehicles are hidden from Trip Dispatcher
      </p>

      <div className={styles.tableCard}>
        {loading ? (
          <div className={styles.loading}>Loading vehicles…</div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No vehicles found"
            message="Add your first vehicle or adjust filters."
            action={
              <Link to="/vehicles/new" className={styles.primaryBtn}>
                <FiPlus /> Add Vehicle
              </Link>
            }
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Registration</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Capacity</th>
                  <th>Odometer</th>
                  <th>Cost</th>
                  <th>Region</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((vehicle) => (
                  <tr key={vehicle.id}>
                    <td>
                      <button
                        type="button"
                        className={styles.linkish}
                        onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                      >
                        {vehicle.registrationNumber}
                      </button>
                    </td>
                    <td>
                      <div className={styles.nameCell}>
                        <strong>{vehicle.vehicleName}</strong>
                        <span>{vehicle.vehicleModel}</span>
                      </div>
                    </td>
                    <td>{vehicle.vehicleType}</td>
                    <td>{formatNumber(vehicle.capacity)} kg</td>
                    <td>{formatNumber(vehicle.odometer)} km</td>
                    <td>{formatCurrency(vehicle.acquisitionCost)}</td>
                    <td>{vehicle.region}</td>
                    <td>
                      <StatusBadge status={vehicle.status} />
                    </td>
                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          title="View"
                          onClick={() => navigate(`/vehicles/${vehicle.id}`)}
                        >
                          <FiEye />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => navigate(`/vehicles/${vehicle.id}/edit`)}
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          className={styles.danger}
                          onClick={() => handleDelete(vehicle)}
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
              Page {meta.page} of {meta.totalPages} · {meta.total} vehicles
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

export default Vehicles;
