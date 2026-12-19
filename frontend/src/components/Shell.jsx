import { useCallback, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export const VIEWS = [
  { key: 'pending', label: 'Pending' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
  { key: 'all', label: 'All tasks' },
];

export default function Shell() {
  const { user, logout } = useAuth();
  const { pathname, search } = useLocation();
  const [stats, setStats] = useState(null);

  const refreshStats = useCallback(() => {
    api.get('/tasks/stats').then(setStats).catch(() => {});
  }, []);
  useEffect(refreshStats, [refreshStats]);

  const current = new URLSearchParams(search).get('view') || 'pending';

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">Tasklane</div>
        <nav aria-label="Task views">
          {VIEWS.map((v) => {
            const active = pathname === '/' && current === v.key;
            return (
              <Link
                key={v.key}
                to={v.key === 'pending' ? '/' : `/?view=${v.key}`}
                className={`navlink${active ? ' active' : ''}${v.key === 'overdue' && stats?.overdue ? ' alert' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <span>{v.label}</span>
                {stats && <span className="count">{stats[v.key]}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <Link to="/profile" className={`navlink${pathname === '/profile' ? ' active' : ''}`}>
            <span>{user.name}</span>
          </Link>
          <button className="btn ghost" onClick={logout}>Log out</button>
        </div>
      </aside>
      <main className="main">
        <Outlet context={{ refreshStats }} />
      </main>
    </div>
  );
}
