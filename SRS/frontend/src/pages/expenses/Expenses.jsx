import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Receipt, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmModal from '../../components/ui/ConfirmModal';
import useAuthStore from '../../store/authStore';
import api from '../../api/axios';
import { formatDate, formatCurrency } from '../../utils/formatDate';

const Expenses = () => {
  const { user } = useAuthStore();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [params, setParams] = useState({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' });
  const [deleteId, setDeleteId] = useState(null);
  const [approveModal, setApproveModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/expenses', { params });
      setExpenses(data.data);
      setPagination(data.pagination);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/expenses/${deleteId}`);
      toast.success('Expense deleted');
      setDeleteId(null);
      fetchExpenses();
    } catch {
      // handled
    }
  };

  const handleApprove = async (id, status) => {
    try {
      await api.put(`/expenses/${id}/approve`, {
        status,
        rejectionReason: status === 'REJECTED' ? rejectReason : undefined,
      });
      toast.success(`Expense ${status.toLowerCase()}`);
      setApproveModal(null);
      setRejectReason('');
      fetchExpenses();
    } catch {
      // handled
    }
  };

  const canApprove = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const columns = [
    {
      header: 'Expense',
      accessor: 'title',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Receipt className="w-4 h-4 text-yellow-600" />
          </div>
          <div>
            <p className="font-medium">{row.title}</p>
            <p className="text-xs text-gray-500">{row.user?.firstName} {row.user?.lastName}</p>
          </div>
        </div>
      ),
    },
    { header: 'Category', accessor: 'category', render: (row) => <span className="badge bg-gray-100 text-gray-700">{row.category}</span> },
    { header: 'Amount', accessor: 'amount', sortable: true, render: (row) => <span className="font-medium">{formatCurrency(row.amount)}</span> },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    { header: 'Date', accessor: 'expenseDate', render: (row) => formatDate(row.expenseDate) },
    { header: 'Project', accessor: 'project', render: (row) => row.project?.name || '-' },
    {
      header: 'Actions',
      accessor: 'id',
      render: (row) => (
        <div className="flex items-center gap-1">
          {canApprove && row.status === 'PENDING' && (
            <>
              <button
                onClick={() => setApproveModal({ id: row.id, title: row.title })}
                className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                title="Approve/Reject"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
            </>
          )}
          {row.userId === user?.id && row.status === 'PENDING' && (
            <button onClick={() => setDeleteId(row.id)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div />
        <Link to="/expenses/new" className="btn-primary">
          <Plus className="w-4 h-4 mr-1" /> Add Expense
        </Link>
      </div>

      <div className="card">
        <DataTable
          columns={columns}
          data={expenses}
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
          searchPlaceholder="Search expenses..."
        />
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Expense"
        message="Are you sure you want to delete this expense?"
        confirmText="Delete"
      />

      {approveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => { setApproveModal(null); setRejectReason(''); }} />
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6 z-10">
            <h3 className="text-lg font-semibold mb-2">Review Expense</h3>
            <p className="text-sm text-gray-600 mb-4">{approveModal.title}</p>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Rejection Reason (required if rejecting)</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="input-field"
                rows={2}
                placeholder="Enter rejection reason..."
              />
              <div className="flex gap-3">
                <button
                  onClick={() => handleApprove(approveModal.id, 'APPROVED')}
                  className="flex-1 btn-primary bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-1" /> Approve
                </button>
                <button
                  onClick={() => handleApprove(approveModal.id, 'REJECTED')}
                  disabled={!rejectReason.trim()}
                  className="flex-1 btn-danger"
                >
                  <XCircle className="w-4 h-4 mr-1" /> Reject
                </button>
              </div>
              <button
                onClick={() => { setApproveModal(null); setRejectReason(''); }}
                className="w-full btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
