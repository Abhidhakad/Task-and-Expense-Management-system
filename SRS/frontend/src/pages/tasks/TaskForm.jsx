import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Loader2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { taskSchema } from '../../validations/task';
import api from '../../api/axios';

const TaskForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: { status: 'TODO', priority: 'MEDIUM' },
  });

  useEffect(() => {
    api.get('/projects', { params: { limit: 100 } }).then(({ data }) => {
      setProjects(data.data || []);
    }).catch(() => {});
    api.get('/users', { params: { role: 'EMPLOYEE', limit: 100 } }).then(({ data }) => {
      setEmployees(data.data || []);
    }).catch(() => {});

    if (isEdit) {
      api.get(`/tasks/${id}`).then(({ data }) => {
        const task = data.data;
        reset({
          title: task.title,
          description: task.description || '',
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
          estimatedHours: task.estimatedHours ? Number(task.estimatedHours) : null,
          projectId: task.projectId || '',
          assigneeId: task.assigneeId || '',
        });
        setLoading(false);
      }).catch(() => navigate('/tasks'));
    } else {
      const state = location.state;
      if (state?.projectId) {
        reset((prev) => ({ ...prev, projectId: state.projectId }));
      }
    }
  }, [id, isEdit, reset, navigate, location.state]);

  const onSubmit = async (formData) => {
    setSaving(true);
    try {
      const payload = {
        ...formData,
        dueDate: formData.dueDate || null,
        estimatedHours: formData.estimatedHours || null,
        projectId: formData.projectId || null,
        assigneeId: formData.assigneeId || null,
      };

      if (isEdit) {
        await api.put(`/tasks/${id}`, payload);
        toast.success('Task updated');
      } else {
        await api.post('/tasks', payload);
        toast.success('Task created');
      }
      navigate('/tasks');
    } catch {
      // handled
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="max-w-2xl">
      <Link to="/tasks" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Tasks
      </Link>
      <div className="card">
        <h2 className="text-xl font-semibold mb-6">{isEdit ? 'Edit Task' : 'Create Task'}</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
            <input {...register('title')} className="input-field" />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea {...register('description')} className="input-field" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select {...register('status')} className="input-field">
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW">Review</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select {...register('priority')} className="input-field">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
              <select {...register('projectId')} className="input-field">
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
              <select {...register('assigneeId')} className="input-field">
                <option value="">Select Employee</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input type="date" {...register('dueDate')} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Est. Hours</label>
              <input type="number" step="0.5" {...register('estimatedHours', { valueAsNumber: true })} className="input-field" />
              {errors.estimatedHours && <p className="text-red-500 text-xs mt-1">{errors.estimatedHours.message}</p>}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : isEdit ? 'Update Task' : 'Create Task'}
            </button>
            <Link to="/tasks" className="btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
