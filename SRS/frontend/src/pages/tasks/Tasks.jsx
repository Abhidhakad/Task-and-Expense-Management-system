import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmModal from '../../components/ui/ConfirmModal';
import useAuthStore from '../../store/authStore';
import api from '../../api/axios';
import { formatDate, formatRelative } from '../../utils/formatDate';

const Tasks = () => {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [params, setParams] = useState({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' });
  const [deleteId, setDeleteId] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks', { params });
      setTasks(data.data);
      setPagination(data.pagination);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/tasks/${deleteId}`);
      toast.success('Task deleted');
      setDeleteId(null);
      fetchTasks();
    } catch {
      // handled
    }
  };

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const columns = [
    {
      header: 'Task',
      accessor: 'title',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <CheckSquare className="w-4 h-4 text-green-600" />
          </div>
          <div>
            <Link to={`/tasks/${row.id}`} className="font-medium text-gray-900 hover:text-primary-600">{row.title}</Link>
            <p className="text-xs text-gray-500">{row.project?.name || 'No project'}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Assignee',
      accessor: 'assignee',
      render: (row) => row.assignee ? `${row.assignee.firstName} ${row.assignee.lastName}` : '-',
    },
    { header: 'Priority', accessor: 'priority', render: (row) => <StatusBadge status={row.priority} /> },
    { header: 'Status', accessor: 'status', render: (row) => <StatusBadge status={row.status} /> },
    { header: 'Due Date', accessor: 'dueDate', sortable: true, render: (row) => row.dueDate ? formatDate(row.dueDate) : '-' },
    { header: 'Created', accessor: 'createdAt', sortable: true, render: (row) => formatRelative(row.createdAt) },
    ...(canManage ? [{
      header: 'Actions',
      accessor: 'id',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link to={`/tasks/${row.id}/edit`} className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded">
            <Edit2 className="w-4 h-4" />
          </Link>
          <button onClick={() => setDeleteId(row.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    }] : []),
  ];

  return (
    <div>
      {canManage && (
        <div className="flex items-center justify-between mb-6">
          <div />
          <Link to="/tasks/new" className="btn-primary">
            <Plus className="w-4 h-4 mr-1" /> Add Task
          </Link>
        </div>
      )}

      <div className="card">
        <DataTable
          columns={columns}
          data={tasks}
          pagination={pagination}
          onPageChange={(page) => setParams((p) => ({ ...p, page }))}
          onSort={(sortBy) => setParams((p) => ({
            ...p, sortBy,
            sortOrder: p.sortBy === sortBy && p.sortOrder === 'asc' ? 'desc' : 'asc',
          }))}
          onSearch={(search) => setParams((p) => ({ ...p, search, page: 1 }))}
          sortBy={params.sortBy}
          sortOrder={params.sortOrder}
          isLoading={loading}
          searchPlaceholder="Search tasks..."
        />
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task?"
        confirmText="Delete"
      />
    </div>
  );
};

export default Tasks;
