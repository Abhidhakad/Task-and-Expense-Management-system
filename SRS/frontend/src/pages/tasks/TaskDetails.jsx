import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import useAuthStore from '../../store/authStore';
import api from '../../api/axios';
import { formatDate, formatRelative } from '../../utils/formatDate';

const TaskDetails = () => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');

  const fetchTask = async () => {
    try {
      const { data } = await api.get(`/tasks/${id}`);
      setTask(data.data);
    } catch {
      toast.error('Failed to load task');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTask(); }, [id]);

  const handleAddComment = async () => {
    if (!comment.trim()) return;
    try {
      await api.post(`/tasks/${id}/comments`, { comment });
      setComment('');
      toast.success('Comment added');
      fetchTask();
    } catch {
      // handled
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    try {
      await api.put(`/tasks/${id}`, { status: newStatus });
      toast.success('Status updated');
      fetchTask();
    } catch {
      // handled
    }
  };

  if (loading) return <LoadingSpinner text="Loading task..." />;
  if (!task) return <p className="text-gray-500">Task not found</p>;

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER' || task.assigneeId === user?.id;

  return (
    <div className="max-w-4xl space-y-6">
      <Link to="/tasks" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Back to Tasks
      </Link>

      <div className="card">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">{task.title}</h2>
          <StatusBadge status={task.status} size="md" />
        </div>
        <p className="text-gray-600 mb-4">{task.description || 'No description'}</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Priority</p>
            <StatusBadge status={task.priority} />
          </div>
          <div>
            <p className="text-gray-500">Assignee</p>
            <p className="font-medium">{task.assignee ? `${task.assignee.firstName} ${task.assignee.lastName}` : '-'}</p>
          </div>
          <div>
            <p className="text-gray-500">Project</p>
            <p className="font-medium">{task.project?.name || '-'}</p>
          </div>
          <div>
            <p className="text-gray-500">Due Date</p>
            <p className="font-medium">{task.dueDate ? formatDate(task.dueDate) : '-'}</p>
          </div>
        </div>

        {canManage && (
          <div className="mt-4 flex flex-wrap gap-2">
            {['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'].map((s) => (
              <button
                key={s}
                onClick={() => handleUpdateStatus(s)}
                disabled={task.status === s}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  task.status === s
                    ? 'bg-primary-50 border-primary-300 text-primary-700 cursor-not-allowed'
                    : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {s.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Comments ({task.comments?.length || 0})</h3>

        <div className="space-y-4 mb-4">
          {task.comments?.map((c) => (
            <div key={c.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-medium text-primary-600">
                  {c.user?.firstName?.[0]}{c.user?.lastName?.[0]}
                </span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{c.user?.firstName} {c.user?.lastName}</span>
                  <span className="text-xs text-gray-400">{formatRelative(c.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-700 mt-1">{c.comment}</p>
              </div>
            </div>
          ))}
          {(!task.comments || task.comments.length === 0) && (
            <p className="text-sm text-gray-400">No comments yet</p>
          )}
        </div>

        {canManage && (
          <div className="flex gap-2">
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
              placeholder="Add a comment..."
              className="input-field flex-1"
            />
            <button onClick={handleAddComment} className="btn-primary">
              <Send className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskDetails;
