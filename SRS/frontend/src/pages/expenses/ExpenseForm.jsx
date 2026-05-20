import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Loader2, ArrowLeft, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { expenseSchema } from '../../validations/expense';
import api from '../../api/axios';

const ExpenseForm = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [projects, setProjects] = useState([]);
  const [file, setFile] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(expenseSchema),
  });

  useEffect(() => {
    api.get('/projects', { params: { limit: 100 } }).then(({ data }) => {
      setProjects(data.data || []);
    }).catch(() => {});
  }, []);

  const onSubmit = async (formData) => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', formData.title);
      fd.append('description', formData.description || '');
      fd.append('amount', String(formData.amount));
      fd.append('category', formData.category);
      fd.append('expenseDate', formData.expenseDate);
      if (formData.projectId) fd.append('projectId', formData.projectId);
      if (formData.taskId) fd.append('taskId', formData.taskId);
      if (file) fd.append('billFile', file);

      await api.post('/expenses', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Expense submitted');
      navigate('/expenses');
    } catch {
      // handled
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <Link to="/expenses" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Expenses
      </Link>
      <div className="card">
        <h2 className="text-xl font-semibold mb-6">Submit Expense</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input {...register('title')} className="input-field" placeholder="Office supplies, travel..." />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea {...register('description')} className="input-field" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
              <input type="number" step="0.01" {...register('amount', { valueAsNumber: true })} className="input-field" placeholder="0.00" />
              {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select {...register('category')} className="input-field">
                <option value="">Select</option>
                {['TRAVEL','FOOD','OFFICE_SUPPLIES','EQUIPMENT','TRANSPORTATION','ACCOMMODATION','UTILITIES','SOFTWARE','HARDWARE','OTHER'].map((c) => (
                  <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
                ))}
              </select>
              {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expense Date</label>
              <input type="date" {...register('expenseDate')} className="input-field" />
              {errors.expenseDate && <p className="text-red-500 text-xs mt-1">{errors.expenseDate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project (optional)</label>
              <select {...register('projectId')} className="input-field">
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bill/Receipt (PDF, JPG, PNG)</label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 text-sm">
                <Upload className="w-4 h-4" />
                {file ? file.name : 'Upload File'}
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="hidden"
                />
              </label>
              {file && (
                <button type="button" onClick={() => setFile(null)} className="text-sm text-red-500">
                  Remove
                </button>
              )}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Expense'}
            </button>
            <Link to="/expenses" className="btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseForm;
