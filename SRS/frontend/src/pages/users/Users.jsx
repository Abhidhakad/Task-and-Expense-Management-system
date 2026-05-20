import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, User, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmModal from '../../components/ui/ConfirmModal';
import api from '../../api/axios';
import { formatDate } from '../../utils/formatDate';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [params, setParams] = useState({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' });
  const [deleteId, setDeleteId] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users', { params });
      setUsers(data.data);
      setPagination(data.pagination);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/users/${deleteId}`);
      toast.success('User deleted');
      setDeleteId(null);
      fetchUsers();
    } catch {
      // handled
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await api.patch(`/users/${id}/toggle-active`);
      toast.success('User status toggled');
      fetchUsers();
    } catch {
      // handled
    }
  };

  const columns = [
    {
      header: 'Name',
      accessor: 'firstName',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-primary-600" />
          </div>
          <div>
            <p className="font-medium">{row.firstName} {row.lastName}</p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    { header: 'Role', accessor: 'role', render: (row) => <StatusBadge status={row.role} /> },
    { header: 'Department', accessor: 'department' },
    { header: 'Status', accessor: 'isActive', render: (row) => row.isActive
      ? <span className="badge bg-green-100 text-green-800">Active</span>
      : <span className="badge bg-red-100 text-red-800">Inactive</span>
    },
    { header: 'Joined', accessor: 'createdAt', sortable: true, render: (row) => formatDate(row.createdAt) },
    {
      header: 'Actions',
      accessor: 'id',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link to={`/users/${row.id}/edit`} className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded">
            <Edit2 className="w-4 h-4" />
          </Link>
          <button onClick={() => handleToggleActive(row.id)} className="p-1.5 text-gray-500 hover:text-yellow-600 hover:bg-yellow-50 rounded" title="Toggle active">
            {row.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
          </button>
          <button onClick={() => setDeleteId(row.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div />
        <Link to="/users/new" className="btn-primary">
          <Plus className="w-4 h-4 mr-1" /> Add User
        </Link>
      </div>

      <div className="card">
        <DataTable
          columns={columns}
          data={users}
          pagination={pagination}
          onPageChange={(page) => setParams((p) => ({ ...p, page }))}
          onSort={(sortBy) => setParams((p) => ({
            ...p,
            sortBy,
            sortOrder: p.sortBy === sortBy && p.sortOrder === 'asc' ? 'desc' : 'asc',
          }))}
          onSearch={(search) => setParams((p) => ({ ...p, search, page: 1 }))}
          sortBy={params.sortBy}
          sortOrder={params.sortOrder}
          isLoading={loading}
          searchPlaceholder="Search users..."
        />
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
        confirmText="Delete"
      />
    </div>
  );
};

export default Users;
