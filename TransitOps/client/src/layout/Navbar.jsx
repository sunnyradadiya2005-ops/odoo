import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiBell, FiLogOut, FiMenu, FiMoon, FiSearch, FiSun, FiZap } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/roles';
import { globalSearch, getNotifications, markNotificationRead } from '../services/userService';
import styles from './Navbar.module.css';

const Navbar = ({ onMenuToggle, darkMode, onToggleTheme, pageTitle }) => {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const searchRef = useRef(null);
  const unread = notifications.filter((n) => n.status === 'UNREAD').length;
  const canDispatch = hasRole('ADMIN', 'FLEET_MANAGER');
  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    getNotifications().then(setNotifications).catch(() => {});
  }, []);

  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults(null);
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        setResults(await globalSearch(query.trim()));
      } catch {
        setResults(null);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setResults(null);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const go = (path) => {
    setQuery('');
    setResults(null);
    navigate(path);
  };

  const highlight = (text) => {
    if (!query) return text;
    const idx = String(text).toLowerCase().indexOf(query.toLowerCase());
    if (idx < 0) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark>{text.slice(idx, idx + query.length)}</mark>
        {text.slice(idx + query.length)}
      </>
    );
  };

  return (
    <header className={styles.navbar}>
      <button type="button" className={styles.iconBtn} onClick={onMenuToggle} aria-label="Toggle navigation">
        <FiMenu />
      </button>

      {pageTitle ? (
        <div className={styles.pageTitle}>
          <span>Workspace</span>
          <strong>{pageTitle}</strong>
        </div>
      ) : null}

      <div className={styles.search} ref={searchRef}>
        <FiSearch aria-hidden="true" />
        <input
          type="search"
          placeholder="Search fleet assets, drivers, trips…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Global search"
        />
        {results ? (
          <div className={styles.searchPanel} role="listbox">
            <p className={styles.group}>Fleet Assets</p>
            {results.vehicles.length === 0 ? (
              <p className={styles.emptyHint}>No matching assets</p>
            ) : (
              results.vehicles.map((v) => (
                <button key={v.id} type="button" onClick={() => go(`/vehicles/${v.id}`)}>
                  {highlight(`${v.registrationNumber} · ${v.vehicleName}`)}
                </button>
              ))
            )}
            <p className={styles.group}>Driver Registry</p>
            {results.drivers.length === 0 ? (
              <p className={styles.emptyHint}>No matching drivers</p>
            ) : (
              results.drivers.map((d) => (
                <button key={d.id} type="button" onClick={() => go(`/drivers/${d.id}`)}>
                  {highlight(d.name)}
                </button>
              ))
            )}
            <p className={styles.group}>Transport Operations</p>
            {results.trips.length === 0 ? (
              <p className={styles.emptyHint}>No matching trips</p>
            ) : (
              results.trips.map((t) => (
                <button key={t.id} type="button" onClick={() => go(`/trips/${t.id}`)}>
                  {highlight(`${t.source} → ${t.destination}`)}
                </button>
              ))
            )}
          </div>
        ) : null}
      </div>

      <div className={styles.right}>
        <button type="button" className={styles.iconBtn} onClick={onToggleTheme} aria-label="Toggle theme">
          {darkMode ? <FiSun /> : <FiMoon />}
        </button>

        <div className={styles.notifWrap}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setShowNotifs((v) => !v)}
            aria-label="Notifications"
          >
            <FiBell />
            {unread > 0 ? <span className={styles.badge}>{unread}</span> : null}
          </button>
          {showNotifs ? (
            <div className={styles.notifPanel}>
              <div className={styles.notifHead}>
                <strong>Notifications</strong>
                <span>{unread} unread</span>
              </div>
              {notifications.length === 0 ? (
                <p className={styles.emptyHint}>You are all caught up</p>
              ) : (
                notifications.slice(0, 6).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className={styles.notifItem}
                    onClick={async () => {
                      if (n.status === 'UNREAD') {
                        await markNotificationRead(n.id);
                        setNotifications((prev) =>
                          prev.map((x) => (x.id === n.id ? { ...x, status: 'READ' } : x))
                        );
                      }
                    }}
                  >
                    <strong>{n.title}</strong>
                    <span>{n.message}</span>
                  </button>
                ))
              )}
            </div>
          ) : null}
        </div>

        {canDispatch ? (
          <button type="button" className={styles.dispatchBtn} onClick={() => navigate('/trips')}>
            <FiZap /> Dispatch Center
          </button>
        ) : null}

        <div className={styles.user}>
          <div className={styles.userMeta}>
            <span className={styles.userName}>{user?.name}</span>
            <span className={styles.rolePill}>{ROLE_LABELS[user?.role] || user?.role}</span>
          </div>
          <button type="button" className={styles.avatar} onClick={() => navigate('/profile')} aria-label="Open profile">
            {initials}
          </button>
        </div>

        <button type="button" className={styles.iconBtn} onClick={logout} aria-label="Sign out">
          <FiLogOut />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
