import { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Breadcrumb from './Breadcrumb';
import styles from './AppLayout.module.css';

const THEME_KEY = 'transitops_theme';
const SIDEBAR_KEY = 'transitops_sidebar_collapsed';

const TITLE_MAP = {
  dashboard: 'Operational Dashboard',
  vehicles: 'Fleet Assets',
  drivers: 'Driver Registry',
  trips: 'Dispatch Center',
  maintenance: 'Maintenance Management',
  'fuel-expenses': 'Fuel & Expense Ledger',
  reports: 'Business Intelligence',
  settings: 'System Settings',
  users: 'User Administration',
  profile: 'My Profile',
};

const AppLayout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(SIDEBAR_KEY) === '1';
  });
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(THEME_KEY) === 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0');
    document.documentElement.style.setProperty(
      '--sidebar-current',
      collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)'
    );
  }, [collapsed]);

  const pageTitle = useMemo(() => {
    const part = location.pathname.split('/').filter(Boolean)[0];
    return TITLE_MAP[part] || 'TransitOps';
  }, [location.pathname]);

  return (
    <div className={`${styles.shell} ${collapsed ? styles.shellCollapsed : ''}`}>
      <Sidebar
        open={sidebarOpen}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        onNavigate={() => setSidebarOpen(false)}
      />

      {sidebarOpen ? (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className={styles.main}>
        <Navbar
          onMenuToggle={() => setSidebarOpen((v) => !v)}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((v) => !v)}
          pageTitle={pageTitle}
        />
        <main className={styles.content}>
          <Breadcrumb />
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
