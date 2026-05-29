import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminAPI } from '../api/api';
import '../styles/admin.css';

const AdminDashboard = () => {
  const [workers, setWorkers] = useState([]);
  const [currentTab, setCurrentTab] = useState('pending');
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const adminUser = localStorage.getItem('admin_user');
  const navigate = useNavigate();

  useEffect(() => {
    if (!adminUser) {
      navigate('/');
      return;
    }
    fetchWorkers();
  }, [adminUser, navigate]);

  const fetchWorkers = async () => {
    try {
      const data = await AdminAPI.getAllWorkers();
      setWorkers(data);
    } catch (error) {
      console.error('Error loading workers:', error);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    if (!confirm(`Are you sure you want to change status to ${status}?`)) return;
    try {
      await AdminAPI.updateWorkerStatus(id, status);
      alert(`Status updated to ${status}`);
      fetchWorkers();
    } catch (error) {
      alert('Operation failed: ' + error.message);
    }
  };

  const handleDeleteWorker = async (id) => {
    if (!confirm('Are you sure you want to PERMANENTLY delete this worker?')) return;
    try {
      await AdminAPI.deleteWorker(id);
      alert('Worker deleted successfully.');
      fetchWorkers();
    } catch (error) {
      alert('Deletion failed: ' + error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_user');
    localStorage.removeItem('user_type');
    navigate('/');
  };

  const filteredWorkers = workers.filter(w => w.status === currentTab);

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <div className="brand">LHF Admin</div>
        <ul className="nav-links">
          <li><a href="#" className="active"><i className="fas fa-user-check"></i> Verifications</a></li>
        </ul>
        <button className="logout-btn" onClick={logout}>
          <i className="fas fa-sign-out-alt"></i> Logout
        </button>
      </aside>

      <main className="main-content">
        <header>
          <div>
            <h1>Worker Verification</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage and verify service providers</p>
          </div>
          <div className="admin-user">
            <span>Welcome, <strong>{adminUser || 'Admin'}</strong></span>
          </div>
        </header>

        <div className="stats-grid">
          <div className="stat-card">
            <p style={{ color: 'var(--text-secondary)' }}>Total Professionals</p>
            <h2>{workers.length}</h2>
          </div>
          <div className="stat-card">
            <p style={{ color: 'var(--text-secondary)' }}>Pending Verifications</p>
            <h2>{workers.filter(w => w.status === 'pending').length}</h2>
          </div>
        </div>

        <div className="data-section">
          <div className="admin-tabs">
            {['pending', 'verified', 'rejected', 'blocked'].map(tab => (
              <div 
                key={tab} 
                className={`tab-item ${currentTab === tab ? 'active' : ''}`} 
                onClick={() => setCurrentTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </div>
            ))}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table id="workerTable">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Email</th>
                  <th>ID Proof</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredWorkers.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem' }}>No {currentTab} workers found</td></tr>
                ) : (
                  filteredWorkers.map(worker => (
                    <tr key={worker.id}>
                      <td><strong>{worker.full_name}</strong></td>
                      <td><span className="badge">{worker.category}</span></td>
                      <td>
                        <span className={`badge-${worker.status === 'verified' ? 'success' : (worker.status === 'pending' ? 'warning' : 'danger')}`}>
                          {worker.status.toUpperCase()}
                        </span>
                      </td>
                      <td>{worker.email}</td>
                      <td>
                        <button className="btn-action" onClick={() => window.open(worker.aadhar_photo, '_blank')}>
                          <i className="fas fa-eye"></i> View ID
                        </button>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-action" onClick={() => { setSelectedWorker(worker); setIsModalOpen(true); }}>
                            <i className="fas fa-info-circle"></i> Details
                          </button>
                          {worker.status === 'pending' && (
                            <>
                              <button className="btn-tick" onClick={() => handleUpdateStatus(worker.id, 'verified')}><i className="fas fa-check"></i></button>
                              <button className="btn-wrong" onClick={() => handleUpdateStatus(worker.id, 'rejected')}><i className="fas fa-times"></i></button>
                            </>
                          )}
                          {worker.status === 'verified' && (
                            <button className="btn-wrong" onClick={() => handleUpdateStatus(worker.id, 'blocked')} title="Block"><i className="fas fa-ban"></i></button>
                          )}
                          {worker.status === 'blocked' && (
                            <button className="btn-tick" onClick={() => handleUpdateStatus(worker.id, 'verified')} title="Unblock"><i className="fas fa-undo"></i></button>
                          )}
                          <button className="btn-delete" onClick={() => handleDeleteWorker(worker.id)}><i className="fas fa-trash"></i></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {isModalOpen && selectedWorker && (
        <div className="modal" style={{ display: 'block' }} onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedWorker.full_name} Details</h2>
              <span className="close-modal" onClick={() => setIsModalOpen(false)}>&times;</span>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">Email Address</span>
                <span className="detail-value">{selectedWorker.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Phone Number</span>
                <span className="detail-value">{selectedWorker.phone || 'Not provided'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Category</span>
                <span className="detail-value">{selectedWorker.category}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Experience</span>
                <span className="detail-value">{selectedWorker.experience} Years</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Address</span>
                <span className="detail-value">{selectedWorker.address}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Current Status</span>
                <span className="detail-value">{selectedWorker.status.toUpperCase()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
