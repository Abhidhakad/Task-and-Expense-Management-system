import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, FolderKanban } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmModal from '../../components/ui/ConfirmModal';
import useAuthStore from '../../store/authStore';
import useProjectStore from '../../store/projectStore';
import { formatDate, formatCurrency } from '../../utils/formatDate';

const Projects = () => {
  const { user } = useAuthStore();
  const { projects, pagination, loading } = useProjectStore();
  const fetchProjects = useProjectStore((s) => s.fetchProjects);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const [params, setParams] = useState({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' });
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { fetchProjects(params); }, [params, fetchProjects]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteProject(deleteId);
      toast.success('Project deleted');
      setDeleteId(null);
      fetchProjects(params);
    } catch {
      toast.error('Failed to delete project');
    }
  };

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const columns = [
    {
      header: 'Project',
      accessor: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <FolderKanban className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <Link to={`/projects/${row.id}`} className="font-medium text-gray-900 hover:text-primary-600">{row.name}</Link>
            <p className="text-xs text-gray-500">{row._count?.tasks} tasks</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Manager',
      accessor: 'manager',
      render: (row) => row.manager ? `${row.manager.firstName} ${row.manager.lastName}` : '-',
    },
    { header: 'Status', accessor: 'status', render: (row) => <StatusBadge status={row.status} /> },
    { header: 'Budget', accessor: 'budget', render: (row) => row.budget ? formatCurrency(row.budget) : '-' },
    { header: 'Start Date', accessor: 'startDate', render: (row) => formatDate(row.startDate) },
    { header: 'End Date', accessor: 'endDate', render: (row) => formatDate(row.endDate) },
    ...(canManage ? [{
      header: 'Actions',
      accessor: 'id',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Link to={`/projects/${row.id}/edit`} className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded">
            <Edit2 className="w-4 h-4" />
          </Link>
          {user?.role === 'ADMIN' && (
            <button onClick={() => setDeleteId(row.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    }] : []),
  ];

  return (
    <div>
      {canManage && (
        <div className="flex items-center justify-between mb-6">
          <div />
          <Link to="/projects/new" className="btn-primary">
            <Plus className="w-4 h-4 mr-1" /> Add Project
          </Link>
        </div>
      )}

      <div className="card">
        <DataTable
          columns={columns}
          data={projects}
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
          searchPlaceholder="Search projects..."
        />
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Project"
        message="Are you sure you want to delete this project?"
        confirmText="Delete"
      />
    </div>
  );
};

export default Projects;
