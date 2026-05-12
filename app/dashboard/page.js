'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      fetchUser();
      fetchGroups();
    }
  }, [mounted]);

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        router.push('/login');
      }
    } catch (err) {
      console.error('Error:', err);
      router.push('/login');
    }
  };

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/groups');
      const data = await res.json();
      setGroups(data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async () => {
    if (!newGroupName.trim()) return;
    
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newGroupName, description: newGroupDesc })
      });
      
      if (res.ok) {
        setShowCreateModal(false);
        setNewGroupName('');
        setNewGroupDesc('');
        fetchGroups();
      }
    } catch (err) {
      console.error('Error:', err);
    }
  };

  if (!mounted || loading) return <div className="card">Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1>Welcome back, {user?.name}! 👋</h1>
          <p style={{ color: '#888888', marginTop: '5px' }}>Track and split expenses with friends</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          + New Group
        </button>
      </div>
      
      <h2 style={{ marginBottom: '20px' }}>Your Groups</h2>
      
      {groups.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <p style={{ fontSize: '18px', marginBottom: '20px' }}>No groups yet</p>
          <p style={{ color: '#888888', marginBottom: '30px' }}>Create a group to start splitting expenses with friends!</p>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            Create Your First Group
          </button>
        </div>
      ) : (
        <div className="groups-grid">
          {groups.map(group => (
            <Link key={group.id} href={`/groups/${group.id}`} style={{ textDecoration: 'none' }}>
              <div className="group-card">
                <h3>{group.name}</h3>
                <p>{group.description || 'No description'}</p>
                <div className="group-stats">
                  <span>👥 {group.member_count || 1} members</span>
                  <span>💰 {group.expense_count || 0} expenses</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      
      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Group</h2>
            <input
              type="text"
              placeholder="Group Name"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="modal-input"
              autoFocus
            />
            <textarea
              placeholder="Description (optional)"
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              className="modal-textarea"
            />
            <div className="modal-buttons">
              <button onClick={createGroup} className="btn-primary">Create</button>
              <button onClick={() => setShowCreateModal(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}