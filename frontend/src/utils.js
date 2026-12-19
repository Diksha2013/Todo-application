const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
export const formatDue = (iso) => fmt.format(new Date(iso));

// <input type="datetime-local"> needs "YYYY-MM-DDTHH:mm" in local time.
export function toLocalInput(iso) {
  const d = iso ? new Date(iso) : new Date(Date.now() + 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const isOverdue = (task) => {
  if (task.completed || !task.dueDate) return false;

  const dueTime = new Date(task.dueDate).getTime();

  return !Number.isNaN(dueTime) && dueTime < Date.now();
};