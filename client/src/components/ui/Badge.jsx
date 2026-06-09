export function Badge({ children, color = 'slate' }) {
  const map = {
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    red: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
  };
  return <span className={`badge ${map[color] || map.slate}`}>{children}</span>;
}

export function statusColor(status) {
  switch (status) {
    case 'pending': return 'amber';
    case 'approved': return 'green';
    case 'rejected': return 'red';
    case 'returned': return 'blue';
    case 'overdue': return 'red';
    default: return 'slate';
  }
}
