import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, FolderKanban, CheckSquare, Receipt,
  TrendingUp, Clock, AlertCircle, DollarSign,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, formatCurrency, formatRelative } from '../../utils/formatDate';
import useAuthStore from '../../store/authStore';
import useDashboardStore from '../../store/dashboardStore';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

const Dashboard = () => {
  const { user } = useAuthStore();
  const { data, loading } = useDashboardStore();
  const fetchDashboard = useDashboardStore((s) => s.fetchDashboard);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  if (user?.role === 'ADMIN') return <AdminDashboard data={data} />;
  if (user?.role === 'MANAGER') return <ManagerDashboard data={data} />;
  return <EmployeeDashboard data={data} />;
};

const AdminDashboard = ({ data }) => {
  if (!data) return null;

  const totalUsers = data.users?.reduce((sum, r) => sum + r._count.id, 0) || 0;
  const totalProjects = data.projects?.reduce((sum, r) => sum + r._count.id, 0) || 0;
  const totalTasks = data.tasks?.reduce((sum, r) => sum + r._count.id, 0) || 0;
  const totalExpenses = data.expenses?.reduce((sum, r) => sum + r._count.id, 0) || 0;

  const taskChartData = data.tasks?.filter((t) => t.status).map((t) => ({
    name: t.status,
    value: t._count.id,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={totalUsers} icon={Users} color="primary" />
        <StatCard title="Total Projects" value={totalProjects} icon={FolderKanban} color="blue" />
        <StatCard title="Total Tasks" value={totalTasks} icon={CheckSquare} color="green" />
        <StatCard title="Total Expenses" value={totalExpenses} icon={Receipt} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Tasks by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={taskChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Recent Users</h3>
          <div className="space-y-3">
            {data.recentUsers?.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{u.firstName} {u.lastName}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <StatusBadge status={u.role} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Tasks</h3>
        <div className="space-y-3">
          {data.recentTasks?.map((t) => (
            <div key={t.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div>
                <Link to={`/tasks/${t.id}`} className="text-sm font-medium text-gray-900 hover:text-primary-600">{t.title}</Link>
                <p className="text-xs text-gray-500">
                  {t.assignee ? `${t.assignee.firstName} ${t.assignee.lastName}` : 'Unassigned'}
                </p>
              </div>
              <StatusBadge status={t.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ManagerDashboard = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Managed Projects" value={data.managedProjects?.length || 0} icon={FolderKanban} color="primary" />
        <StatCard title="Team Tasks" value={data.teamTasks?.length || 0} icon={CheckSquare} color="blue" />
        <StatCard title="Pending Approvals" value={data.pendingExpenses?.length || 0} icon={AlertCircle} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Pending Expense Approvals</h3>
          {data.pendingExpenses?.length === 0 ? (
            <p className="text-gray-500 text-sm">No pending expenses</p>
          ) : (
            <div className="space-y-3">
              {data.pendingExpenses?.map((e) => (
                <div key={e.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-gray-500">{e.user?.firstName} {e.user?.lastName} - {formatCurrency(e.amount)}</p>
                  </div>
                  <Link to={`/expenses`} className="text-xs text-primary-600 hover:text-primary-700">Review</Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Your Projects</h3>
          {data.managedProjects?.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <Link to={`/projects/${p.id}`} className="text-sm font-medium text-gray-900 hover:text-primary-600">{p.name}</Link>
              <StatusBadge status={p.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const EmployeeDashboard = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="My Tasks" value={data.myTasks?.length || 0} icon={CheckSquare} color="primary" />
        <StatCard title="Completed" value={data.taskStats?.find(t => t.status === 'COMPLETED')?._count.id || 0} icon={TrendingUp} color="green" />
        <StatCard title="Pending" value={data.taskStats?.find(t => t.status === 'TODO')?._count.id || 0} icon={Clock} color="yellow" />
        <StatCard title="Total Expenses" value={formatCurrency(data.expenseStats?.reduce((sum, e) => sum + Number(e._sum.amount || 0), 0))} icon={DollarSign} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">My Tasks</h3>
          {data.myTasks?.length === 0 ? (
            <p className="text-gray-500 text-sm">No tasks assigned</p>
          ) : (
            <div className="space-y-3">
              {data.myTasks?.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <Link to={`/tasks/${t.id}`} className="text-sm font-medium text-gray-900 hover:text-primary-600">{t.title}</Link>
                    <p className="text-xs text-gray-500">{t.project?.name}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          )}
          <Link to="/tasks" className="text-sm text-primary-600 hover:text-primary-700 mt-3 inline-block">View all tasks</Link>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-4">My Expenses</h3>
          {data.myExpenses?.length === 0 ? (
            <p className="text-gray-500 text-sm">No expenses submitted</p>
          ) : (
            <div className="space-y-3">
              {data.myExpenses?.map((e) => (
                <div key={e.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-gray-500">{formatCurrency(e.amount)}</p>
                  </div>
                  <StatusBadge status={e.status} />
                </div>
              ))}
            </div>
          )}
          <Link to="/expenses/new" className="text-sm text-primary-600 hover:text-primary-700 mt-3 inline-block">Submit new expense</Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
