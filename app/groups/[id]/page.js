'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function GroupDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    paid_by: '',
    split_type: 'equal'
  });
  const [memberEmail, setMemberEmail] = useState('');
  const [addMemberError, setAddMemberError] = useState('');

  useEffect(() => {
    if (id) {
      fetchGroupData();
    }
  }, [id]);

  const fetchGroupData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/groups/${id}`);
      if (res.ok) {
        const data = await res.json();
        setGroup(data.group || null);
        setMembers(data.members || []);
        setExpenses(data.expenses || []);
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      console.error('Error fetching group:', err);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const addExpense = async () => {
    if (!newExpense.description || !newExpense.amount || !newExpense.paid_by) {
      alert('Please fill all fields');
      return;
    }

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          group_id: parseInt(id),
          description: newExpense.description,
          amount: parseFloat(newExpense.amount),
          paid_by: parseInt(newExpense.paid_by),
          split_type: newExpense.split_type
        })
      });

      if (res.ok) {
        setShowExpenseModal(false);
        setNewExpense({ description: '', amount: '', paid_by: '', split_type: 'equal' });
        fetchGroupData();
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to add expense');
      }
    } catch (err) {
      console.error('Error adding expense:', err);
      alert('Failed to add expense');
    }
  };

  const addMember = async () => {
    if (!memberEmail.trim()) {
      setAddMemberError('Please enter an email address');
      return;
    }

    try {
      const res = await fetch(`/api/groups/${id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: memberEmail })
      });

      if (res.ok) {
        setShowMemberModal(false);
        setMemberEmail('');
        setAddMemberError('');
        fetchGroupData();
      } else {
        const error = await res.json();
        setAddMemberError(error.error || 'Failed to add member');
      }
    } catch (err) {
      setAddMemberError('Failed to add member');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  if (loading) {
    return <div className="card">Loading group...</div>;
  }

  if (!group) {
    return (
      <div className="card">
        <h2>Group Not Found</h2>
        <p>The group you're looking for doesn't exist.</p>
        <button onClick={() => router.push('/dashboard')} className="btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Group Header */}
      <div className="group-header">
        <div>
          <h1>{group.name}</h1>
          <p className="group-description">{group.description || 'No description'}</p>
        </div>
        <div className="group-actions">
          <button onClick={() => setShowExpenseModal(true)} className="btn-primary">
            + Add Expense
          </button>
          <button onClick={() => setShowMemberModal(true)} className="btn-secondary">
            + Add Member
          </button>
        </div>
      </div>

      {/* Members Section */}
      <div className="card">
        <h2>Members ({members.length})</h2>
        {members.length === 0 ? (
          <p className="empty-state">No members yet. Add members to start splitting expenses!</p>
        ) : (
          <div className="members-list">
            {members.map((member) => (
              <div key={member.id} className="member-item">
                <div className="member-avatar">👤</div>
                <div className="member-info">
                  <div className="member-name">{member.name}</div>
                  <div className="member-email">{member.email}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expenses Section */}
      <div className="card">
        <h2>Expenses ({expenses.length})</h2>
        {expenses.length === 0 ? (
          <p className="empty-state">No expenses yet. Add your first expense!</p>
        ) : (
          <div className="expenses-list">
            {expenses.map((expense) => (
              <div key={expense.id} className="expense-item">
                <div className="expense-icon">💰</div>
                <div className="expense-details">
                  <div className="expense-description">{expense.description}</div>
                  <div className="expense-meta">
                    Paid by {expense.paid_by_name} • {new Date(expense.expense_date).toLocaleDateString()}
                  </div>
                </div>
                <div className="expense-amount">{formatCurrency(expense.amount)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {showExpenseModal && (
        <div className="modal-overlay" onClick={() => setShowExpenseModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Expense</h2>
            <input
              type="text"
              placeholder="Description"
              value={newExpense.description}
              onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
              className="modal-input"
            />
            <input
              type="number"
              placeholder="Amount"
              value={newExpense.amount}
              onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
              className="modal-input"
            />
            <select
              value={newExpense.paid_by}
              onChange={(e) => setNewExpense({...newExpense, paid_by: e.target.value})}
              className="modal-input"
            >
              <option value="">Select who paid</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
            <div className="modal-buttons">
              <button onClick={addExpense} className="btn-primary">Add Expense</button>
              <button onClick={() => setShowExpenseModal(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Member</h2>
            <input
              type="email"
              placeholder="Member's email address"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              className="modal-input"
            />
            {addMemberError && <div className="error-message">{addMemberError}</div>}
            <div className="modal-buttons">
              <button onClick={addMember} className="btn-primary">Add Member</button>
              <button onClick={() => setShowMemberModal(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}