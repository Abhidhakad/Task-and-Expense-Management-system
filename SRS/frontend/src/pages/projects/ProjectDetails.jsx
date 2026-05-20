import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Edit2, UserPlus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import useAuthStore from '../../store/authStore';
import api from '../../api/axios';
import { formatDate, formatCurrency } from '../../utils/formatDate';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddMember, setShowAddMember] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');

  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.data);
    } catch {
      toast.error('Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProject(); }, [id]);

  const handleAddMember = async () => {
    if (!selectedUser) return;
    try {
      await api.post(`/projects/${id}/members`, { userId: selectedUser });
      toast.success('Member added');
      setSelectedUser('');
      setShowAddMember(false);
      fetchProject();
    } catch {
      // handled
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await api.delete(`/projects/${id}/members/${userId}`);
      toast.success('Member removed');
      fetchProject();
    } catch {
      // handled
    }
  };

  const openAddMember = async () => {
    try {
      const { data } = await api.get('/users', { params: { limit: 100 } });
      setUsers(data.data || []);
      setShowAddMember(true);
    } catch { /* ignore */ }
  };

  if (loading) return <LoadingSpinner text="Loading project..." />;
  if (!project) return <p className="text-gray-500">Project not found</p>;

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const existingMemberIds = project.members?.map((m) => m.userId) || [];

  return (
    <div className="space-y-6 max-w-4xl">
      <Link to="/projects" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Projects
      </Link>

      <div className="card">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{project.name}</h2>
            <p className="text-gray-500 mt-1">{project.description}</p>
          </div>
          {canManage && (
            <Link to={`/projects/${id}/edit`} className="btn-secondary">
              <Edit2 className="w-4 h-4 mr-1" /> Edit
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div>
            <p className="text-xs text-gray-500">Status</p>
            <StatusBadge status={project.status} size="md" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Manager</p>
            <p className="text-sm font-medium">{project.manager ? `${project.manager.firstName} ${project.manager.lastName}` : '-'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Budget</p>
            <p className="text-sm font-medium">{project.budget ? formatCurrency(project.budget) : '-'}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Duration</p>
            <p className="text-sm font-medium">{formatDate(project.startDate)} - {formatDate(project.endDate)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Tasks ({project.tasks?.length || 0})</h3>
            {canManage && (
              <Link to="/tasks/new" state={{ projectId: id }} className="btn-primary text-sm">
                Add Task
              </Link>
            )}
          </div>
          <div className="space-y-2">
            {project.tasks?.map((t) => (
              <Link key={t.id} to={`/tasks/${t.id}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
                <div>
                  <p className="text-sm font-medium">{t.title}</p>
                  <p className="text-xs text-gray-500">{t.assignee ? `${t.assignee.firstName} ${t.assignee.lastName}` : 'Unassigned'}</p>
                </div>
                <StatusBadge status={t.status} />
              </Link>
            ))}
            {(!project.tasks || project.tasks.length === 0) && (
              <p className="text-sm text-gray-400">No tasks yet</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Team ({project.members?.length || 0})</h3>
            {canManage && (
              <button onClick={openAddMember} className="btn-secondary text-sm">
                <UserPlus className="w-4 h-4 mr-1" /> Add
              </button>
            )}
          </div>
          <div className="space-y-2">
            {project.members?.map((m) => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium">{m.user.firstName} {m.user.lastName}</p>
                  <p className="text-xs text-gray-500">{m.user.email} - {m.user.role}</p>
                </div>
                {canManage && (
                  <button onClick={() => handleRemoveMember(m.userId)} className="p-1 text-gray-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {showAddMember && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="input-field mb-2"
              >
                <option value="">Select user</option>
                {users.filter((u) => !existingMemberIds.includes(u.id)).map((u) => (
                  <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>
                ))}
              </select>
              <div className="flex gap-2">
                <button onClick={handleAddMember} className="btn-primary text-sm">Add</button>
                <button onClick={() => setShowAddMember(false)} className="btn-secondary text-sm">Cancel</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
