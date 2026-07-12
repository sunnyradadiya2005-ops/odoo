import { NavLink } from 'react-router-dom';
import {
  FiBarChart2,
  FiChevronLeft,
  FiChevronRight,
  FiDroplet,
  FiGrid,
  FiMap,
  FiSettings,
  FiShield,
  FiTool,
  FiTruck,
  FiUsers,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { canAccessRoute } from '../utils/roles';
import styles from './Sidebar.module.css';

const NAV_SECTIONS = [
  {
    title: 'Operations',
    items: [
      { to: '/dashboard', label: 'Operational Dashboard', short: 'Dashboard', icon: FiGrid },
      { to: '/trips', label: 'Dispatch Center', short: 'Dispatch', icon: FiMap },
      { to: '/vehicles', label: 'Fleet Assets', short: 'Fleet', icon: FiTruck },
      { to: '/drivers', label: 'Driver Registry', short: 'Drivers', icon: FiUsers },
    ],
  },
  {
    title: 'Lifecycle',
    items: [
      { to: '/maintenance', label: 'Maintenance Mgmt', short: 'Maintain', icon: FiTool },
      { to: '/fuel-expenses', label: 'Fuel & Expense Ledger', short: 'Ledger', icon: FiDroplet },
    ],
  },
  {
    title: 'Insights',
    items: [
      { to: '/reports', label: 'Business Intelligence', short: 'Analytics', icon: FiBarChart2 },
      { to: '/users', label: 'Credentials & Access', short: 'Users', icon: FiShield },
      { to: '/settings', label: 'System Settings', short: 'Settings', icon: FiSettings },
    ],
  },
];

const Sidebar = ({ open, collapsed, onToggleCollapse, onNavigate }) => {
  const { user } = useAuth();

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => canAccessRoute(user?.role, item.to)),
  })).filter((section) => section.items.length > 0);

  return (
    <aside
      className={`${styles.sidebar} ${open ? styles.open : ''} ${collapsed ? styles.collapsed : ''}`}
      aria-label="Primary navigation"
    >
      <div className={styles.brand}>
        <div className={styles.mark} aria-hidden="true">
          TO
        </div>
        {!collapsed ? (
          <div className={styles.brandText}>
            <strong>TransitOps</strong>
            <span>Fleet Operations ERP</span>
          </div>
        ) : null}
      </div>

      <nav className={styles.nav}>
        {sections.map((section) => (
          <div key={section.title} className={styles.section}>
            {!collapsed ? <p className={styles.sectionTitle}>{section.title}</p> : null}
            {section.items.map(({ to, label, short, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                title={label}
                className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
                onClick={onNavigate}
              >
                <Icon aria-hidden="true" />
                <span>{collapsed ? short : label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <button
        type="button"
        className={styles.collapseBtn}
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
        {!collapsed ? <span>Collapse</span> : null}
      </button>
    </aside>
  );
};

export default Sidebar;
