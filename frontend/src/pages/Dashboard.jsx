import { useCallback, useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { VIEWS } from '../components/Shell.jsx';
import TaskItem from '../components/TaskItem.jsx';
import TaskForm from '../components/TaskForm.jsx';

const EMPTY = {
  pending: 'Nothing pending. Add a task to get started.',
  upcoming: 'No upcoming tasks.',
  overdue: 'Nothing overdue. You are on track.',
  completed: 'No completed tasks yet.',
  all: 'You have no tasks yet. Add your first one.',
};

export default function Dashboard() {
  const { refreshStats } = useOutletContext();
  const [params] = useSearchParams();
  const view = VIEWS.some((v) => v.key === params.get('view'))
    ? params.get('view')
    : 'pending';

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('due');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setError('');
    try {
      const d = await api.get('/tasks', {
        status: view === 'all' ? '' : view,
        search: debounced,
        priority,
        sort,
      });
      setTasks(d.tasks);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [view, debounced, priority, sort]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const changed = async () => {
    await Promise.all([load(), refreshStats()]);
  };

  async function toggle(task) {
    try {
      await api.patch(`/tasks/${task._id}/complete`, {
        completed: !task.completed,
      });
      changed();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`))
      return;

    try {
      await api.del(`/tasks/${task._id}`);
      changed();
    } catch (e) {
      setError(e.message);
    }
  }

  async function save(payload) {
    if (editing === 'new') await api.post('/tasks', payload);
    else await api.put(`/tasks/${editing._id}`, payload);

    setEditing(null);
    changed();
  }

  const filtering = debounced || priority;

  return (
    <main className="dashboard">

      <header className="page-head">
        <h1>{VIEWS.find((v) => v.key === view).label}</h1>

        <button
          className="btn primary"
          onClick={() => setEditing('new')}
        >
          + Add task
        </button>
      </header>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search title or description"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search tasks"
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="">Any priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort tasks"
        >
          <option value="due">Soonest due</option>
          <option value="priority">Highest priority</option>
          <option value="newest">Newest first</option>
        </select>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      <section className="dashboard-content">
        {loading ? (
          <p className="muted">Loading tasks…</p>
        ) : tasks.length === 0 ? (
          <p className="empty">
            {filtering
              ? 'No tasks match your search or filters.'
              : EMPTY[view]}
          </p>
        ) : (
          <ul className="tasks">
            {tasks.map((t) => (
              <TaskItem
                key={t._id}
                task={t}
                onToggle={toggle}
                onEdit={setEditing}
                onDelete={remove}
              />
            ))}
          </ul>
        )}
      </section>

      {editing && (
        <TaskForm
          task={editing === 'new' ? null : editing}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}

    </main>
  );
}