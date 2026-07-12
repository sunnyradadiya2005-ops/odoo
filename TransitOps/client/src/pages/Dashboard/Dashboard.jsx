import { Link } from 'react-router-dom';
import {
  FiAlertTriangle,
  FiActivity,
  FiClock,
  FiDollarSign,
  FiTool,
  FiTruck,
  FiUsers,
  FiZap,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { ROLE_LABELS } from '../../utils/roles';
import useDashboard from '../../hooks/useDashboard';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import ChartCard from '../../components/ChartCard';
import styles from './Dashboard.module.css';

const greetingForHour = (hour) => {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const Dashboard = () => {
  const { user, hasRole } = useAuth();
  const { data, loading, error, reload } = useDashboard();
  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.skeletonHero} />
        <div className={styles.cards}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={styles.skeletonCard} />
          ))}
        </div>
        <div className={styles.chartGrid}>
          <div className={styles.skeletonPanel} />
          <div className={styles.skeletonPanel} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.state}>
        <FiAlertTriangle className={styles.errorIcon} />
        <h2>Unable to load operational dashboard</h2>
        <p>{error}</p>
        <button type="button" className={styles.retry} onClick={reload}>
          Retry
        </button>
      </div>
    );
  }

  const { cards, charts, recentTrips = [] } = data;
  const statusLabels = charts.vehicleStatus.labels;
  const statusValues = charts.vehicleStatus.values;
  const onTripVehicles = statusValues[statusLabels.indexOf('ON_TRIP')] || 0;
  const driverLabels = charts.driverStatus?.labels || [];
  const driverValues = charts.driverStatus?.values || [];
  const activeDrivers =
    (driverValues[driverLabels.indexOf('AVAILABLE')] || 0) +
    (driverValues[driverLabels.indexOf('ON_TRIP')] || 0);
  const operationalCost = (charts.expenseBreakdown?.values || []).reduce(
    (sum, v) => sum + Number(v || 0),
    0
  );
  const completedTrips = recentTrips.filter((t) => t.status === 'COMPLETED').length;
  const completionHint =
    recentTrips.length > 0
      ? `${Math.round((completedTrips / recentTrips.length) * 100)}% in recent set`
      : 'No recent trips';

  const canDispatch = hasRole('ADMIN', 'FLEET_MANAGER');

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>{dateLabel}</p>
          <h1>
            {greetingForHour(now.getHours())}, {user?.name?.split(' ')[0] || 'Operator'}
          </h1>
          <p className={styles.heroSub}>
            {ROLE_LABELS[user?.role] || user?.role} · Operational Dashboard · Fleet performance
            at a glance
          </p>
        </div>
        <div className={styles.heroActions}>
          {canDispatch ? (
            <Link to="/trips/new" className={styles.primaryAction}>
              <FiZap /> New Dispatch
            </Link>
          ) : null}
          <Link to="/reports" className={styles.secondaryAction}>
            <FiActivity /> Business Intelligence
          </Link>
        </div>
      </header>

      <section className={styles.cards} aria-label="Performance indicators">
        <StatCard
          label="Active Vehicles"
          value={cards.activeVehicles}
          tone="info"
          icon={FiTruck}
          description="Operable fleet assets"
          trend="stable"
          trendLabel="Live"
        />
        <StatCard
          label="Vehicles Available"
          value={cards.availableVehicles}
          tone="success"
          icon={FiTruck}
          description="Ready for allocation"
          trend="up"
          trendLabel="Ready"
        />
        <StatCard
          label="Vehicles On Trip"
          value={onTripVehicles}
          tone="accent"
          icon={FiActivity}
          description="Currently deployed"
          trend="up"
          trendLabel="Active"
        />
        <StatCard
          label="In Maintenance"
          value={cards.maintenance}
          tone="warning"
          icon={FiTool}
          description="Lifecycle work orders"
          trend={cards.maintenance > 0 ? 'down' : 'stable'}
          trendLabel="Shop"
        />
        <StatCard
          label="Active Drivers"
          value={activeDrivers}
          tone="info"
          icon={FiUsers}
          description="Available + on trip"
          trend="stable"
          trendLabel="Roster"
        />
        <StatCard
          label="Running Trips"
          value={cards.tripsRunning}
          tone="accent"
          icon={FiZap}
          description="Dispatched operations"
          trend="up"
          trendLabel="Live"
        />
        <StatCard
          label="Fleet Utilization"
          value={cards.fleetUtilization}
          suffix="%"
          tone="success"
          icon={FiActivity}
          description="Asset utilization rate"
          trend={cards.fleetUtilization >= 40 ? 'up' : 'stable'}
          trendLabel="KPI"
        />
        <StatCard
          label="Operational Cost"
          value={`₹${Math.round(operationalCost).toLocaleString('en-IN')}`}
          tone="warning"
          icon={FiDollarSign}
          description="Expense ledger total"
          trend="stable"
          trendLabel="YTD"
        />
      </section>

      <section className={styles.chartGrid} aria-label="Operational analytics">
        <ChartCard
          title="Trip Distribution"
          type="bar"
          labels={charts.tripsPerMonth.labels}
          values={charts.tripsPerMonth.values}
        />
        <ChartCard
          title="Fuel Consumption Cost"
          type="line"
          labels={charts.fuelCost.labels}
          values={charts.fuelCost.values}
        />
        <ChartCard
          title="Monthly Expenses"
          type="doughnut"
          labels={charts.expenseBreakdown.labels}
          values={charts.expenseBreakdown.values}
        />
        <ChartCard
          title="Vehicle Status"
          type="doughnut"
          labels={charts.vehicleStatus.labels.map((l) => l.replaceAll('_', ' '))}
          values={charts.vehicleStatus.values}
        />
        <ChartCard
          title="Driver Availability"
          type="bar"
          labels={(charts.driverStatus?.labels || []).map((l) => l.replaceAll('_', ' '))}
          values={charts.driverStatus?.values || []}
        />
        <ChartCard
          title="Maintenance Cost"
          type="line"
          labels={charts.maintenanceCost.labels}
          values={charts.maintenanceCost.values}
        />
      </section>

      <section className={styles.mainGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div>
              <h2>Recent Transport Operations</h2>
              <p>{completionHint}</p>
            </div>
            <Link to="/trips">Open Dispatch Center</Link>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Trip</th>
                  <th>Fleet Asset</th>
                  <th>Driver</th>
                  <th>Workflow Status</th>
                  <th>Route</th>
                </tr>
              </thead>
              <tbody>
                {recentTrips.length === 0 ? (
                  <tr>
                    <td colSpan={5} className={styles.empty}>
                      <FiClock /> No transport operations yet — create a draft trip to begin.
                    </td>
                  </tr>
                ) : (
                  recentTrips.map((trip, index) => (
                    <tr key={trip.id}>
                      <td>
                        <Link to={`/trips/${trip.id}`}>TR{String(index + 1).padStart(3, '0')}</Link>
                      </td>
                      <td>{trip.vehicle?.registrationNumber || '—'}</td>
                      <td>{trip.driver?.name || '—'}</td>
                      <td>
                        <StatusBadge status={trip.status} />
                      </td>
                      <td>
                        {trip.source} → {trip.destination}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div>
              <h2>Fleet Utilization Snapshot</h2>
              <p>Asset lifecycle distribution</p>
            </div>
          </div>
          <ul className={styles.statusBars}>
            {statusLabels.map((label, i) => {
              const value = statusValues[i] || 0;
              const total = statusValues.reduce((a, b) => a + b, 0) || 1;
              const pct = Math.round((value / total) * 100);
              const colors = {
                AVAILABLE: 'var(--color-success)',
                ON_TRIP: 'var(--color-primary)',
                IN_SHOP: 'var(--color-warning)',
                RETIRED: 'var(--color-danger)',
              };
              return (
                <li key={label}>
                  <div className={styles.statusMeta}>
                    <span>{label.replaceAll('_', ' ')}</span>
                    <strong>
                      {value} · {pct}%
                    </strong>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{
                        width: `${pct}%`,
                        background: colors[label] || 'var(--color-primary)',
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
