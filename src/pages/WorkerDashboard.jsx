import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkerAPI, BookingsAPI } from '../api/api';
import '../styles/worker_dashboard.css';

const WorkerDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [incomingJobs, setIncomingJobs] = useState([]);
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: '', phone: '', address: '' });
  const [fetchError, setFetchError] = useState(null);

  const workerId = localStorage.getItem('user_id');
  const userType = localStorage.getItem('user_type');
  const navigate = useNavigate();

  useEffect(() => {
    if (!workerId || userType !== 'worker') {
      navigate('/');
      return;
    }
    document.body.classList.add('worker-mode');
    fetchData();
    return () => document.body.classList.remove('worker-mode');
  }, [workerId, userType, navigate]);

  const fetchData = async () => {
    setFetchError(null);
    try {
      const profileData = await WorkerAPI.getProfile(workerId);
      setProfile(profileData);
      setEditForm({ 
        full_name: profileData.full_name, 
        phone: profileData.phone, 
        address: profileData.address 
      });

      const allJobs = await BookingsAPI.getForWorker(workerId);
      setHistory(allJobs);

      if (profileData.status === 'verified') {
        const jobs = await WorkerAPI.getIncomingJobs(workerId);
        setIncomingJobs(jobs);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setFetchError(error.message);
    }
  };

  const handleAcceptJob = async (id) => {
    if (!window.confirm('Accept this job?')) return;
    try {
      await BookingsAPI.updateStatus(id, 'accepted', parseInt(workerId));
      alert('Job accepted!');
      fetchData();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleCompleteJob = async (id) => {
    if (!window.confirm('Mark job as completed?')) return;
    try {
      await BookingsAPI.updateStatus(id, 'completed', parseInt(workerId));
      alert('Job completed!');
      fetchData();
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleProfileUpdate = async () => {
    try {
      await WorkerAPI.updateProfile(workerId, editForm);
      alert('Profile updated!');
      setIsEditing(false);
      fetchData();
    } catch (error) {
      alert('Update failed: ' + error.message);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  if (fetchError) {
    return (
      <div className="error-container" style={{ textAlign: 'center', padding: '50px' }}>
        <h2>Something went wrong</h2>
        <p>{fetchError}</p>
        <button className="btn btn-primary" onClick={fetchData}>Try Again</button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="loading-container" style={{ textAlign: 'center', padding: '100px' }}>
        <i className="fas fa-spinner fa-spin" style={{ fontSize: '3rem', color: 'var(--primary-color)' }}></i>
        <p style={{ marginTop: '20px' }}>Loading your dashboard...</p>
      </div>
    );
  }

  const getCategoryIcon = (category) => {
    const cat = category?.toLowerCase();
    if (cat === 'electrician') return 'fas fa-bolt';
    if (cat === 'plumber') return 'fas fa-faucet';
    if (cat === 'mechanic') return 'fas fa-wrench';
    return 'fas fa-tools';
  };

  const filteredHistory = filter === 'all' ? history : history.filter(h => h.status === filter);

  // Capitalize category for display
  const displayCategory = profile.category ? profile.category.charAt(0).toUpperCase() + profile.category.slice(1) : '';

  return (
    <div className="dashboard-page">
      <nav className="dashboard-nav">
        <div className="container">
          <div className="nav-content">
            <h2>
              <i className="fas fa-home"></i>
              Local Help Finder - Worker Dashboard
            </h2>
            <div className="nav-right">
              <button className="btn btn-profile" onClick={() => setIsProfileOpen(true)}>
                <span className="profile-icon"><i className="fas fa-user"></i></span>
                <span>My Profile</span>
              </button>
              <button className="btn btn-logout" onClick={logout}>Logout</button>
            </div>
          </div>
        </div>
      </nav>

      {/* Profile Sidebar */}
      <div className={`profile-sidebar ${isProfileOpen ? 'active' : ''}`}>
        <div className="profile-header">
          <h3><i className="fas fa-user"></i> My Profile</h3>
          <button className="close-profile" onClick={() => setIsProfileOpen(false)}>×</button>
        </div>
        <div className="profile-content">
          <div className="profile-field">
            <label>Full Name</label>
            {!isEditing ? <p>{profile.full_name}</p> : <input type="text" value={editForm.full_name} onChange={e => setEditForm({ ...editForm, full_name: e.target.value })} />}
          </div>
          <div className="profile-field">
            <label>Email Address</label>
            <p>{profile.email}</p>
          </div>
          <div className="profile-field">
            <label>Phone Number</label>
            {!isEditing ? <p>{profile.phone}</p> : <input type="text" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />}
          </div>
          <div className="profile-field">
            <label>Service Category</label>
            <p>{profile.category}</p>
          </div>
          <div className="profile-field">
            <label>Experience</label>
            <p>{profile.experience} Years</p>
          </div>
          <div className="profile-field">
            <label>Address</label>
            {!isEditing ? <p>{profile.address}</p> : <textarea value={editForm.address} onChange={e => setEditForm({ ...editForm, address: e.target.value })} />}
          </div>
          <div className="profile-field">
            <label>Account Status</label>
            <p><span className={`badge badge-${profile.status}`}>{profile.status.toUpperCase()}</span></p>
          </div>
          {!isEditing ? (
            <button className="btn btn-secondary btn-full" style={{ marginTop: '20px' }} onClick={() => setIsEditing(true)}>
              <i className="fas fa-edit"></i> Edit Profile
            </button>
          ) : (
            <button className="btn btn-primary btn-full" style={{ marginTop: '15px' }} onClick={handleProfileUpdate}>
              Save Profile
            </button>
          )}
        </div>
      </div>

      <div className={`overlay ${isProfileOpen ? 'active' : ''}`} onClick={() => setIsProfileOpen(false)}></div>

      <div className="dashboard-container">
        <div className="container">

          {/* Stats Grid */}
          <div className="stats-grid">
            <div className="stat-card" onClick={() => setFilter('all')}>
              <div className="stat-icon"><i className="fas fa-clipboard-list"></i></div>
              <div className="stat-info">
                <h3>TOTAL JOBS</h3>
                <p className="stat-number">{history.length}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon"><i className="fas fa-bell"></i></div>
              <div className="stat-info">
                <h3>NEW REQUESTS</h3>
                <p className="stat-number">{incomingJobs.length}</p>
              </div>
            </div>
            <div className="stat-card" onClick={() => setFilter('accepted')}>
              <div className="stat-icon"><i className="fas fa-check-circle"></i></div>
              <div className="stat-info">
                <h3>ACCEPTED JOBS</h3>
                <p className="stat-number">{history.filter(h => h.status === 'accepted').length}</p>
              </div>
            </div>
            <div className="stat-card" onClick={() => setFilter('completed')}>
              <div className="stat-icon"><i className="fas fa-check"></i></div>
              <div className="stat-info">
                <h3>COMPLETED JOBS</h3>
                <p className="stat-number">{history.filter(h => h.status === 'completed').length}</p>
              </div>
            </div>
          </div>

          <div className="dashboard-main">
            {profile.status === 'verified' && (
              <section className="content-section">
                <h3>
                  <i className="fas fa-clipboard-list"></i> 
                  Incoming {displayCategory} Jobs
                </h3>
                <div className="incoming-jobs-list">
                  {incomingJobs.length === 0 ? (
                    <p style={{ color: '#666', width: '100%', padding: '20px' }}>No new job requests at the moment.</p>
                  ) : (
                    incomingJobs.map(job => (
                      <div key={job.booking_id} className="booking-card incoming-card">
                        <div className="booking-header">
                          <h4><i className={getCategoryIcon(job.service)}></i> {job.service.toUpperCase()} Request</h4>
                          <span className="badge badge-new">NEW</span>
                        </div>
                        <div className="booking-body">
                          <p className="problem-text"><strong>Problem:</strong> {job.problem}</p>
                          
                          {job.problem_photo && (
                            <div className="problem-photo-container large-photo">
                              <img src={job.problem_photo} alt="Problem" onClick={() => window.open(job.problem_photo, '_blank')} />
                            </div>
                          )}

                          <div className="job-details-mini">
                            <p><i className="fas fa-map-marker-alt"></i> <strong>Address:</strong> {job.address}</p>
                            <p><i className="fas fa-calendar-alt"></i> <strong>Date:</strong> {job.date} {job.time}</p>
                          </div>
                        </div>
                        <div className="booking-actions">
                          <button className="btn btn-accept btn-full" onClick={() => handleAcceptJob(job.booking_id)}>
                            Accept Job
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            <section className="content-section">
              <h3>
                <i className="fas fa-history"></i> 
                Job History
              </h3>
              <div className="history-list">
                {filteredHistory.length === 0 ? (
                  <p style={{ color: '#666', width: '100%', padding: '20px' }}>No jobs found.</p>
                ) : (
                  filteredHistory.sort((a, b) => b.booking_id - a.booking_id).map(job => (
                    <div key={job.booking_id} className="booking-card history-card">
                      <div className="booking-header">
                        <h4><i className={getCategoryIcon(job.service)}></i> {job.service.toUpperCase()}</h4>
                        <span className={`badge badge-${job.status}`}>
                          {job.status === 'completed' ? 'JOB COMPLETED' : (job.status === 'accepted' ? 'ACCEPTED' : job.status.toUpperCase())}
                        </span>
                      </div>
                      <div className="booking-body">
                        <p><i className="fas fa-user"></i> <strong>Customer:</strong> {job.customer_name}</p>
                        <p><i className="fas fa-phone"></i> <strong>Phone:</strong> {job.phone}</p>
                        <p><i className="fas fa-map-marker-alt"></i> <strong>Address:</strong> {job.address}</p>
                        <p><i className="fas fa-comment-alt"></i> <strong>Problem:</strong> {job.problem}</p>
                        
                        {job.problem_photo && (
                          <div className="problem-photo-container small-photo">
                            <img src={job.problem_photo} alt="Problem" onClick={() => window.open(job.problem_photo, '_blank')} />
                          </div>
                        )}
                      </div>
                      {job.status === 'accepted' && (
                        <div className="booking-actions">
                          <button className="btn btn-complete btn-full" onClick={() => handleCompleteJob(job.booking_id)}>
                            <i className="fas fa-check-circle"></i> Mark as Done
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
