import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import api from '../../api/axios';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [taskStats, setTaskStats] = useState(null);
  const [expenseStats, setExpenseStats] = useState(null);
  const [projectStats, setProjectStats] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [tasks, expenses, projects] = await Promise.all([
          api.get('/tasks/stats'),
          api.get('/expenses/stats'),
          api.get('/projects/stats'),
        ]);
        setTaskStats(tasks.data.data);
        setExpenseStats(expenses.data.data);
        setProjectStats(projects.data.data);
      } catch {
        toast.error('Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <LoadingSpinner text="Loading reports..." />;

  const taskChartData = taskStats?.byStatus?.map((t) => ({
    name: t.status,
    value: t._count.id,
  })) || [];

  const expenseCategoryData = expenseStats?.byCategory?.map((e) => ({
    name: e.category,
    value: e._count.id,
  })) || [];

  const projectStatusData = projectStats?.map((p) => ({
    name: p.status,
    value: p._count.id,
  })) || [];

  const handleExportCSV = async (type) => {
    try {
      let data;
      if (type === 'tasks') {
        const res = await api.get('/tasks', { params: { limit: 1000 } });
        data = res.data.data;
      } else {
        const res = await api.get('/expenses', { params: { limit: 1000 } });
        data = res.data.data;
      }

      if (!data || data.length === 0) {
        toast.error('No data to export');
        return;
      }

      const headers = Object.keys(data[0]).filter((k) => typeof data[0][k] !== 'object');
      const csv = [
        headers.join(','),
        ...data.map((row) => headers.map((h) => `"${row[h] || ''}"`).join(',')),
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-report.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Report exported');
    } catch {
      toast.error('Export failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Reports & Analytics</h2>
        <div className="flex gap-2">
          <button onClick={() => handleExportCSV('tasks')} className="btn-secondary text-sm">
            <Download className="w-4 h-4 mr-1" /> Export Tasks
          </button>
          <button onClick={() => handleExportCSV('expenses')} className="btn-secondary text-sm">
            <Download className="w-4 h-4 mr-1" /> Export Expenses
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Tasks by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={taskChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Expenses by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={expenseCategoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {expenseCategoryData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Projects by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={projectStatusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Expense Summary</h3>
          {expenseStats?.totals && (
            <div className="space-y-3">
              {Object.entries(expenseStats.totals).map(([status, amount]) => (
                <div key={status} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium capitalize">{status}</span>
                  <span className="text-sm font-semibold">
                    ${Number(amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
