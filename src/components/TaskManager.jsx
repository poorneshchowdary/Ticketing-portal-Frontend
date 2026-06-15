import React, { useState, useEffect } from 'react';
import { api } from '../lib';
import * as Icons from 'lucide-react';
import './TaskManager.css';

const TaskManager = () => {
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Ticket Modal States
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketDescription, setTicketDescription] = useState('');
  const [ticketStatus, setTicketStatus] = useState('PENDING');
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // Assign Modal States
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const openAssignModal = (t) => {
    setSelectedTicket(t);
    setIsAssignModalOpen(true);
  };

const fetchData = async () => {
  setLoading(true);
  setError('');

  try {

    const [ticketsResponse, usersResponse] =
      await Promise.all([
        api.get('/tickets'),
        api.get('/users'),
      ]);

    console.log("RAW TICKETS RESPONSE =", ticketsResponse);
    console.log("TICKETS DATA =", ticketsResponse.data);
    console.log("RAW USERS RESPONSE =", usersResponse);

    console.log("TICKETS DATA =", ticketsResponse.data);
    setTickets(
      Array.isArray(ticketsResponse.data)
        ? ticketsResponse.data
        : []
    );

    setUsers(
      Array.isArray(usersResponse.data)
        ? usersResponse.data
        : []
    );

  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveTicket = async (e) => {
    e.preventDefault();
    if (!ticketTitle.trim() || !ticketDescription.trim()) {
      setError('Title and description are required.');
      return;
    }

    setSubmittingTicket(true);
    setError('');
    setSuccess('');

    try {
      if (editingTicket) {
        await api.put(`/tickets/${editingTicket.ticketId}`, {
          title: ticketTitle.trim(),
          description: ticketDescription.trim(),
          status: ticketStatus,
        });
        setSuccess(`Ticket "${ticketTitle}" updated successfully.`);
      } else {
        await api.post('/tickets', {
          title: ticketTitle.trim(),
          description: ticketDescription.trim(),
          status: ticketStatus,
        });
        setSuccess(`Ticket "${ticketTitle}" registered successfully.`);
      }

      setIsTicketModalOpen(false);
      setEditingTicket(null);
      setTicketTitle('');
      setTicketDescription('');
      setTicketStatus('PENDING');
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.response?.data?.message || 'Failed to save ticket.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleDeleteTicket = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete ticket "${title}"?`)) return;
    setError('');
    setSuccess('');

    try {
      await api.delete(`/tickets/${id}`);
      setSuccess(`Ticket "${title}" deleted.`);
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to delete ticket.');
    }
  };

  const handleAssignTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !selectedUserId) {
      setError('Ticket and User must be selected.');
      return;
    }

    setAssigning(true);
    setError('');
    setSuccess('');

    try {
      await api.put(`/assign/${selectedTicket.ticketId}/${selectedUserId}`);
      const targetUser = users.find(u => String(u.userId) === String(selectedUserId));
      setSuccess(`Ticket "${selectedTicket.title}" successfully assigned to ${targetUser?.name || 'user'}.`);
      setIsAssignModalOpen(false);
      setSelectedTicket(null);
      setSelectedUserId('');
      fetchData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.response?.data?.message || 'Failed to assign ticket.');
    } finally {
      setAssigning(false);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const term = search.toLowerCase();
    const matchesSearch =
      (t.title && t.title.toLowerCase().includes(term)) ||
      (t.description && t.description.toLowerCase().includes(term));
    const matchesStatus =
      statusFilter === 'ALL' ||
      (t.status && t.status.toUpperCase() === statusFilter.toUpperCase());
    return matchesSearch && matchesStatus;
  });

  const isStandaloneAssign = window.location.pathname.includes('/assign');

  if (isStandaloneAssign) {
    return (
      <div className="taskmanager-container standalone-layout">
        <div className="task-header border-bottom">
          <h2 className="task-title">Assign Ticket Operations</h2>
          <p className="task-subtitle">Link open tickets with registered accounts</p>
        </div>

        {error && (
          <div className="task-alert error">
            <Icons.AlertCircle className="alert-icon" />
            <p>{error}</p>
          </div>
        )}
        {success && (
          <div className="task-alert success">
            <Icons.CheckCircle2 className="alert-icon" />
            <p>{success}</p>
          </div>
        )}

        <form onSubmit={handleAssignTicket} className="task-assign-standalone-form">
          <div className="form-group-select">
            <label className="modal-label">Select Ticket</label>
            <select
              value={selectedTicket?.ticketId || ''}
              onChange={(e) => {
                const tk = tickets.find(t => String(t.ticketId) === e.target.value);
                setSelectedTicket(tk || null);
              }}
              className="modal-select"
              required
            >
              <option value="">-- Choose Ticket --</option>
              {tickets.map(t => (
                <option key={t.ticketId} value={t.ticketId}>
                  #{t.ticketId} - {t.title} ({t.status})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group-select">
            <label className="modal-label">Assign User</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="modal-select"
              required
            >
              <option value="">-- Choose Staff Member --</option>
            {users
              .filter(user =>
                user.role &&
                user.role.toUpperCase() !== "ADMIN"
              )
              .map((user) => (
                <option
                  key={user.userId}
                  value={user.userId}
                >
                  {user.name} ({user.role}) - {user.email}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={assigning || !selectedUserId || !selectedTicket}
            className="task-submit-btn"
          >
            {assigning ? (
              <span className="btn-spinner"></span>
            ) : (
              'Assign Ticket'
            )}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="taskmanager-container">
      <div className="task-header flex-header">
        <div>
          <h2 className="task-title">Workspace Tickets</h2>
          <p className="task-subtitle">Manage, track, and delegate workspace tasks</p>
        </div>
        <button
          onClick={() => {
            setEditingTicket(null);
            setTicketTitle('');
            setTicketDescription('');
            setTicketStatus('PENDING');
            setIsTicketModalOpen(true);
          }}
          className="task-create-btn"
        >
          <Icons.Plus className="btn-icon-left" />
          Create Ticket
        </button>
      </div>

      {error && (
        <div className="task-alert error">
          <Icons.AlertCircle className="alert-icon" />
          <p>{error}</p>
        </div>
      )}
      {success && (
        <div className="task-alert success">
          <Icons.CheckCircle2 className="alert-icon" />
          <p>{success}</p>
        </div>
      )}

      {/* Filters */}
      <div className="task-filters">
        <div className="task-search-wrapper">
          <span className="task-search-icon">
            <Icons.Search className="search-icon-svg" />
          </span>
          <input
            type="text"
            placeholder="Search tickets by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="task-search-input"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="task-filter-select"
        >
          <option value="ALL">Show All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
      </div>

      {/* Tickets List */}
      <div className="tickets-card-container">
        {loading && tickets.length === 0 ? (
          <div className="list-loading-spinner">
            <span className="btn-spinner dark-spinner"></span>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="list-empty-msg">
            No tickets found in records.
          </div>
        ) : (
          <div className="tickets-list-wrapper">
            {filteredTickets.map((t) => (
              <div key={t.ticketId} className="ticket-card-row">
                <div className="ticket-info">
                  <div className="ticket-header-row">
                    <span className="ticket-id">#{t.ticketId}</span>
                    <h3 className="ticket-title-text">{t.title}</h3>
                    <span
                      className={`ticket-status-badge ${
                        t.status === 'COMPLETED'
                          ? 'status-completed'
                          : t.status === 'IN_PROGRESS'
                          ? 'status-progress'
                          : 'status-pending'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="ticket-desc-text">{t.description}</p>
                  
                  {/* Assignment */}
                  <div className="ticket-assignment">
                    <Icons.UserCheck className="assign-icon-svg" />
                    {t.assignedTo ? (
                      <span>Assigned: <strong className="assignee-name">{t.assignedTo}</strong></span>
                    ) : (
                      <span className="assignee-unassigned">Unassigned</span>
                    )}
                  </div>
                </div>

                <div className="ticket-actions">
                  <button
                    onClick={() => openAssignModal(t)}
                    className="ticket-action-btn btn-assign"
                  >
                    <Icons.UserCheck className="btn-action-icon" />
                    Assign
                  </button>
                  <button
                    onClick={() => {
                      setEditingTicket(t);
                      setTicketTitle(t.title);
                      setTicketDescription(t.description);
                      setTicketStatus(t.status || 'PENDING');
                      setIsTicketModalOpen(true);
                    }}
                    className="ticket-action-btn btn-edit"
                    title="Edit Ticket"
                  >
                    <Icons.Edit2 className="btn-action-icon" />
                  </button>
                  <button
                    onClick={() => handleDeleteTicket(t.ticketId, t.title)}
                    className="ticket-action-btn btn-delete"
                    title="Delete Ticket"
                  >
                    <Icons.Trash2 className="btn-action-icon" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ticket Create/Edit Modal */}
      {isTicketModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card animate-scale-in">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingTicket ? 'Edit Ticket Info' : 'Create Open Ticket'}
              </h3>
              <button
                onClick={() => setIsTicketModalOpen(false)}
                className="modal-close-btn"
              >
                <Icons.X className="modal-close-icon" />
              </button>
            </div>

            <form onSubmit={handleSaveTicket} className="modal-body">
              <div className="modal-form-group">
                <label className="modal-label">Ticket Title</label>
                <input
                  type="text"
                  placeholder="e.g. Database load latency"
                  value={ticketTitle}
                  onChange={(e) => setTicketTitle(e.target.value)}
                  className="modal-input"
                  required
                />
              </div>

              <div className="modal-form-group">
                <label className="modal-label">Detailed Description</label>
                <textarea
                  placeholder="Elaborate the problem details..."
                  value={ticketDescription}
                  onChange={(e) => setTicketDescription(e.target.value)}
                  className="modal-textarea"
                  required
                ></textarea>
              </div>

              <div className="modal-form-group">
                <label className="modal-label">Status State</label>
                <select
                  value={ticketStatus}
                  onChange={(e) => setTicketStatus(e.target.value)}
                  className="modal-select"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  onClick={() => setIsTicketModalOpen(false)}
                  className="modal-cancel-btn"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="modal-submit-btn"
                >
                  {submittingTicket ? (
                    <span className="btn-spinner"></span>
                  ) : (
                    'Save changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assignment Modal */}
      {isAssignModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card animate-scale-in">
            <div className="modal-header">
              <h3 className="modal-title">Assign Ticket Task</h3>
              <button
                onClick={() => {
                  setIsAssignModalOpen(false);
                  setSelectedTicket(null);
                  setSelectedUserId('');
                }}
                className="modal-close-btn"
              >
                <Icons.X className="modal-close-icon" />
              </button>
            </div>

            <form onSubmit={handleAssignTicket} className="modal-body">
              <div className="modal-info-summary">
                <p className="summary-title">Ticket Description:</p>
                <p className="summary-ticket-title">{selectedTicket?.title}</p>
                <p className="summary-ticket-desc">{selectedTicket?.description}</p>
              </div>

              <div className="modal-form-group">
                <label className="modal-label">Assign User</label>
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="modal-select"
                  required
                >
                  <option value="">-- Choose User --</option>
                  {users
                  .filter(user =>
                    user.role &&
                    user.role.toUpperCase() !== "ADMIN"
                  )
                  .map((user) => (
                    <option
                      key={user.userId}
                      value={user.userId}
                    >
                      {user.name} ({user.role}) - {user.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-footer-actions">
                <button
                  type="button"
                  onClick={() => {
                    setIsAssignModalOpen(false);
                    setSelectedTicket(null);
                    setSelectedUserId('');
                  }}
                  className="modal-cancel-btn"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigning || !selectedUserId}
                  className="modal-submit-btn"
                >
                  {assigning ? (
                    <span className="btn-spinner"></span>
                  ) : (
                    'Delegate Ticket'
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

export default TaskManager;
