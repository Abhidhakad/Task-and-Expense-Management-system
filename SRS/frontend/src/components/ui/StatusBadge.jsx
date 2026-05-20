const statusStyles = {
  // Generic
  ACTIVE: 'bg-green-100 text-green-800',
  INACTIVE: 'bg-gray-100 text-gray-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',

  // Task
  TODO: 'bg-gray-100 text-gray-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  REVIEW: 'bg-purple-100 text-purple-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',

  // Priority
  LOW: 'bg-gray-100 text-gray-600',
  MEDIUM: 'bg-blue-100 text-blue-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800',

  // Project
  PLANNING: 'bg-gray-100 text-gray-800',
  ON_HOLD: 'bg-yellow-100 text-yellow-800',
};

const StatusBadge = ({ status, size = 'sm' }) => {
  const style = statusStyles[status] || 'bg-gray-100 text-gray-800';
  const text = status?.replace(/_/g, ' ') || 'Unknown';

  return (
    <span className={`badge ${style} ${size === 'sm' ? '' : 'px-3 py-1 text-sm'}`}>
      {text}
    </span>
  );
};

export default StatusBadge;
