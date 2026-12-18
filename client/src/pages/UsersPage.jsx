import { useMemo, useState } from 'react';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';

function exportUsersCsv(rows) {
  const header = ['Full Name', 'Email', 'Role', 'Status', 'Created At'];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const lines = [
    header.join(','),
    ...rows.map((u) => [u.fullName, u.email, u.role, u.status, u.createdAt || ''].map(escape).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sums-users-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function UsersPage({
  users = [],
  onAddUser,
  onEditUser,
  onToggleStatus,
  onDeleteUser,
}) {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [formValues, setFormValues] = useState({ fullName: '', email: '', role: 'user', status: 'active' });

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const openAddModal = () => {
    setEditingUser(null);
    setFormValues({ fullName: '', email: '', role: 'user', status: 'active' });
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormValues({
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formValues.fullName.trim() || !formValues.email.trim()) {
      showToast('Full name and email are required.', 'error');
      return;
    }

    try {
      if (editingUser) {
        await onEditUser?.(editingUser.id, formValues);
        showToast('User updated.', 'success');
      } else {
        await onAddUser?.(formValues);
        showToast('User added.', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast(err?.message || 'Unable to save user.', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Search, filter, inspect, create, edit, and manage user access.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              if (filteredUsers.length === 0) return showToast('No users to export.', 'info');
              exportUsersCsv(filteredUsers);
              showToast(`Exported ${filteredUsers.length} users.`, 'success');
            }}
          >
            Export CSV
          </button>
          <button type="button" className="btn btn-primary" onClick={openAddModal}>
            + Add User
          </button>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="filter-group">
            <input
              type="search"
              className="form-input"
              style={{ width: 240 }}
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-input"
              style={{ width: 140 }}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
            <select
              className="form-input"
              style={{ width: 150 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Showing {filteredUsers.length} of {users.length} users
          </span>
        </div>

        {filteredUsers.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No users match your current filters.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className="badge badge-accent">{u.role}</span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          u.status === 'active' ? 'badge-success' : 'badge-danger'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setViewingUser(u)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditModal(u)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onToggleStatus?.(u.id)}
                      >
                        {u.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDeleteUser?.(u.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(viewingUser)}
        title="User Profile Details"
        onClose={() => setViewingUser(null)}
      >
        {viewingUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem' }}>
            <div><strong>Full Name:</strong> {viewingUser.fullName}</div>
            <div><strong>Email:</strong> {viewingUser.email}</div>
            <div><strong>Role:</strong> <span className="badge badge-accent">{viewingUser.role}</span></div>
            <div><strong>Status:</strong> {viewingUser.status}</div>
            <div><strong>Phone:</strong> {viewingUser.phone || 'Not provided'}</div>
            <div><strong>Location:</strong> {viewingUser.location || 'Not provided'}</div>
            <div><strong>Bio:</strong> {viewingUser.bio || 'Not provided'}</div>
            <div>
              <strong>Created:</strong>{' '}
              {viewingUser.createdAt ? new Date(viewingUser.createdAt).toLocaleString() : 'N/A'}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={modalOpen}
        title={editingUser ? 'Edit User' : 'Add New User'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave}>
          <div className="form-field">
            <label className="form-label">Full Name</label>
            <input
              className="form-input"
              value={formValues.fullName}
              onChange={(e) => setFormValues({ ...formValues, fullName: e.target.value })}
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={formValues.email}
              onChange={(e) => setFormValues({ ...formValues, email: e.target.value })}
              required
            />
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Role</label>
              <select
                className="form-input"
                value={formValues.role}
                onChange={(e) => setFormValues({ ...formValues, role: e.target.value })}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Status</label>
              <select
                className="form-input"
                value={formValues.status}
                onChange={(e) => setFormValues({ ...formValues, status: e.target.value })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingUser ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
