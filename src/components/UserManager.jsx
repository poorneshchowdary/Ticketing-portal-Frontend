import React, { useState, useEffect } from 'react';
import { api } from '../lib';
import * as Icons from 'lucide-react';
import './UserManager.css';

const UserManager = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('USER');
  const [submitting, setSubmitting] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/users');
      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve user directory. Please ensure FastAPI gateway is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || !newPassword.trim()) {
      setError('Please fill in all inputs.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/users', {
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      });

      setSuccess(`User "${newName}" successfully created.`);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('USER');
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.response?.data?.message || 'Could not complete user registration.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you absolutely sure you want to delete user "${name}"?`)) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/users/${id}`);
      setSuccess(`User "${name}" has been deleted.`);
      fetchUsers();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to delete target user.');
    }
  };

  const filteredUsers = users.filter((u) => {
    const term = search.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(term)) ||
      (u.email && u.email.toLowerCase().includes(term)) ||
      (u.role && u.role.toLowerCase().includes(term))
    );
  });

  // Pagination bounds
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  return (
    <div className="usermanager-container">
      <div className="user-header flex-header">
        <div>
          <h2 className="user-title">System Accounts Directory</h2>
          <p className="user-subtitle">Register new users and review role privileges</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="user-create-btn"
        >
          <Icons.Plus className="btn-icon-left" />
          Add User
        </button>
      </div>

      {error && (
        <div className="user-alert error">
          <Icons.AlertCircle className="alert-icon" />
          <p>{error}</p>
        </div>
      )}
      {success && (
        <div className="user-alert success">
          <Icons.CheckCircle2 className="alert-icon" />
          <p>{success}</p>
        </div>
      )}

      {/* Search Input */}
      <div className="user-search-wrapper">
        <span className="user-search-icon">
          <Icons.Search className="search-icon-svg" />
        </span>
        <input
          type="text"
          placeholder="Filter by name, email, or role..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="user-search-input"
        />
      </div>

      {/* Data Table */}
      <div className="user-table-card">
        {loading && users.length === 0 ? (
          <div className="list-loading-spinner">
            <span className="btn-spinner dark-spinner"></span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="list-empty-msg">
            No registered users found in the system.
          </div>
        ) : (
          <div className="user-table-responsive">
            <table className="user-table">
              <thead>
                <tr className="user-table-header">
                  <th>Full Name</th>
                  <th>Email Address</th>
                  <th>System Role</th>
                  <th className="actions-column">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.map((user) => (
                  <tr key={user.userId} className="user-table-row">
                    <td className="user-table-name">{user.name}</td>
                    <td className="user-table-email">{user.email}</td>
                    <td>
                      <span
                        className={`user-role-badge ${
                          user.role && user.role.toUpperCase() === 'ADMIN'
                            ? 'role-admin'
                            : 'role-user'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="actions-column">
                      <button
                        onClick={() => handleDeleteUser(user.userId, user.name)}
                        className="user-delete-btn"
                        title="Remove User"
                      >
                        <Icons.Trash2 className="btn-action-icon" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="user-pagination">
          <p className="user-pagination-text">
            Showing Page <span className="font-bold">{currentPage}</span> of{' '}
            <span className="font-bold">{totalPages}</span>
          </p>
          <div className="user-pagination-buttons">
            <button
              onClick={() => setCurrentPage((c) => Math.max(1, c - 1))}
              disabled={currentPage === 1}
              className="user-pagination-btn"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage((c) => Math.min(totalPages, c + 1))}
              disabled={currentPage === totalPages}
              className="user-pagination-btn"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Registration Modal Overlay */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card animate-scale-in">
            <div className="modal-header">
              <h3 className="modal-title">Create New Account</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="modal-close-btn"
              >
                <Icons.X className="modal-close-icon" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="modal-body">
              <div className="modal-form-group">
                <label className="modal-label">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Jane Doe"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="modal-input"
                  required
                />
              </div>

              <div className="modal-form-group">
                <label className="modal-label">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. janedoe@company.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="modal-input"
                  required
                />
              </div>

              <div className="modal-form-group">
                <label className="modal-label">Password Credentials</label>
                <input
                  type="password"
                  placeholder="Specify login password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="modal-input"
                  required
                />
              </div>

              <div className="modal-form-group">
                <label className="modal-label">System Role privilege</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="modal-select"
                >
                  <option value="USER">USER (Standard Member)</option>
                  <option value="ADMIN">ADMIN (Administrator)</option>
                </select>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="modal-cancel-btn"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="modal-submit-btn"
                >
                  {submitting ? (
                    <span className="btn-spinner"></span>
                  ) : (
                    'Add User'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManager;
