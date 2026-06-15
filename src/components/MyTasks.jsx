import React, { useState, useEffect } from 'react';
import { api } from '../lib';
import * as Icons from 'lucide-react';
import './MyTasks.css';

const MyTasks = () => {
  const [mytickets, setMytickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchMyTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/mytickets');
      setMytickets(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve your assigned tickets. Check gateway server connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTickets();
  }, []);

  return (
    <div className="mytasks-container">
      <div className="mytasks-header">
        <div>
          <h2 className="mytasks-title">My Assigned Tickets</h2>
          <p className="mytasks-subtitle">Issues and maintenance tasks assigned to your desk</p>
        </div>
        <button
          onClick={fetchMyTickets}
          className="mytasks-refresh-btn"
        >
          <Icons.RefreshCw className={`refresh-icon-svg ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mytasks-alert">
          <Icons.ShieldAlert className="alert-icon" />
          <p>{error}</p>
        </div>
      )}

      {loading && mytickets.length === 0 ? (
        <div className="mytasks-loading-spinner">
          <span className="btn-spinner"></span>
        </div>
      ) : mytickets.length === 0 ? (
        <div className="mytasks-empty-card">
          <div className="mytasks-empty-icon">
            <Icons.Layers className="footer-icon-svg" />
          </div>
          <h3 className="mytasks-empty-title">No Tickets Assigned</h3>
          <p className="mytasks-empty-desc">Your account is fully caught up! There are no ticket allocations mapped to you at the moment.</p>
        </div>
      ) : (
        <div className="mytasks-grid">
          {mytickets.map((t) => (
            <div key={t.ticketId} className="mytask-card">
              <div>
                <div className="mytask-card-header">
                  <span className="mytask-id">#{t.ticketId}</span>
                  <span
                    className={`mytask-status-badge ${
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
                <h3 className="mytask-title-text">{t.title}</h3>
                <p className="mytask-desc-text">{t.description}</p>
              </div>

              <div className="mytask-footer">
                <Icons.CheckCircle className="footer-icon-svg" />
                <span>Assigned Task</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTasks;
