import { useEffect, useState } from 'react';
import { formatDue, isOverdue } from '../utils.js';

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [overdue, setOverdue] = useState(() => isOverdue(task));

  useEffect(() => {
    const checkOverdue = () => {
      setOverdue(isOverdue(task));
    };

    checkOverdue();

    const interval = setInterval(checkOverdue, 1000);

    return () => clearInterval(interval);
  }, [task.dueDate, task.completed]);

  return (
    <li className={`task${task.completed ? ' done' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        aria-label={task.completed ? `Reopen ${task.title}` : `Mark ${task.title} complete`}
      />

      <div className="task-body">
        <div className="task-title">{task.title}</div>

        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-meta">
          <span className={`pill ${task.priority}`}>
            {task.priority} priority
          </span>

          <span className={overdue ? 'due overdue' : 'due'}>
            {overdue ? 'Overdue: ' : task.completed ? 'Was due ' : 'Due '}
            {formatDue(task.dueDate)}
          </span>
        </div>
      </div>

      <div className="task-actions">
        <button className="btn ghost small" onClick={() => onEdit(task)}>
          Edit
        </button>

        <button className="btn ghost small danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </li>
  );
}