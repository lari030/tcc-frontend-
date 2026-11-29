import { STATUS } from '../constants.js';

export default function StatusBadge({ status }) {
  const info = STATUS[status];
  return (
    <span className="badge" style={{ '--c': info?.color }}>
      {info?.label ?? status}
    </span>
  );
}
