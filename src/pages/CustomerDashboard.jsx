import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerAPI, BookingsAPI } from '../api/api';
import '../styles/customer_dashboard.css';

const CustomerDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    full_name: '',
    phone: '',
    address: ''
  });

  const [bookingForm, setBookingForm] = useState({
    service: '',
    problem: '',
    date: '',
    time: '',
    address: '',
    phone: '',
    problem_photo: null
  });

  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const customerId = localStorage.getItem('user_id');
  const userType = localStorage.getItem('user_type');

  const navigate = useNavigate();

  useEffect(() => {
    if (!customerId || userType !== 'customer') {
      navigate('/');
      return;
    }

    fetchData();
  }, [customerId, userType, navigate]);

  const fetchData = async () => {
    setFetchError(null);

    try {
      const profileData = await CustomerAPI.getProfile(customerId);

      setProfile(profileData);

      setEditForm({
        full_name: profileData.full_name,
        phone: profileData.phone,
        address: profileData.address
      });

      const bookingsData = await BookingsAPI.getForCustomer(customerId);

      setBookings(bookingsData);

    } catch (error) {
      console.error('Error fetching data:', error);
      setFetchError(error.message);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      await BookingsAPI.create(customerId, bookingForm);

      alert('Booking request sent successfully!');

      setBookingForm({
        service: '',
        problem: '',
        date: '',
        time: '',
        address: '',
        phone: '',
        problem_photo: null
      });

      fetchData();

    } catch (error) {
      alert('Booking failed: ' + error.message);

    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setBookingForm({
          ...bookingForm,
          problem_photo: reader.result
        });
      };

      reader.readAsDataURL(file);
    }
  };

  const handleProfileUpdate = async () => {
    try {
      await CustomerAPI.updateProfile(customerId, editForm);

      alert('Profile updated successfully!');

      setIsEditing(false);

      fetchData();

    } catch (error) {
      alert('Update failed: ' + error.message);
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel?')) return;

    try {
      await BookingsAPI.updateStatus(id, 'cancelled', null);

      fetchData();

    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const handleCompleteBooking = async (id, workerId) => {
    if (!window.confirm('Confirm that the job is done?')) return;

    try {
      await BookingsAPI.updateStatus(id, 'completed', workerId);

      fetchData();

    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  const getServiceIcon = (service) => {
    switch (service.toLowerCase()) {
      case 'plumber':
        return 'fa-faucet';

      case 'electrician':
        return 'fa-bolt';

      case 'mechanic':
        return 'fa-wrench';

      default:
        return 'fa-tools';
    }
  };

  if (fetchError) {
    return (
      <div
        className="error-container"
        style={{ textAlign: 'center', padding: '50px' }}
      >
        <h2>Something went wrong</h2>

        <p>{fetchError}</p>

        <button
          className="btn btn-primary"
          onClick={fetchData}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div
        className="loading-container"
        style={{ textAlign: 'center', padding: '100px' }}
      >
        <i
          className="fas fa-spinner fa-spin"
          style={{
            fontSize: '3rem',
            color: 'var(--primary-color)'
          }}
        ></i>

        <p style={{ marginTop: '20px' }}>
          Loading your dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <nav className="dashboard-nav">
        <div className="container">
          <div className="nav-content">
            <h2>
              <i className="fas fa-home"></i> <span>Local Help Finder - Customer Dashboard</span>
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
      <div className={`profile-sidebar ${isProfileOpen ? 'active' : ''}`} id="profileSidebar">
        <div className="profile-header">
          <h3><i className="fas fa-user"></i> My Profile</h3>
          <button className="close-profile" onClick={() => setIsProfileOpen(false)}>×</button>
        </div>
        <div className="profile-content">
          <div className="profile-field">
            <label>Full Name</label>
            {!isEditing ? <p>{profile?.full_name}</p> : <input type="text" value={editForm.full_name} onChange={e => setEditForm({ ...editForm, full_name: e.target.value })} />}
          </div>
          <div className="profile-field">
            <label>Email Address</label>
            <p>{profile?.email}</p>
          </div>
          <div className="profile-field">
            <label>Phone Number</label>
            {!isEditing ? <p>{profile?.phone}</p> : <input type="text" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />}
          </div>
          <div className="profile-field">
            <label>Address</label>
            {!isEditing ? <p>{profile?.address}</p> : <textarea value={editForm.address} onChange={e => setEditForm({ ...editForm, address: e.target.value })} />}
          </div>
          <div className="profile-field">
            <label>Account Status</label>
            <p><span className="badge badge-accepted">Active</span></p>
          </div>
          {!isEditing ? (
            <button className="btn btn-secondary btn-full" style={{ marginTop: '20px' }} onClick={() => setIsEditing(true)}>
              <i className="fas fa-edit"></i> Edit Profile
            </button>
          ) : (
            <button className="btn btn-primary btn-full profile-save-btn" style={{ marginTop: '15px' }} onClick={handleProfileUpdate}>
              Save Profile
            </button>
          )}
        </div>
      </div>

      <div className={`overlay ${isProfileOpen ? 'active' : ''}`} onClick={() => setIsProfileOpen(false)}></div>

      {/* Main Dashboard */}
      <div className="dashboard-container">
        <div className="container">

          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-check-circle"></i>
              </div>
              <div className="stat-info">
                <h3>Completed Services</h3>
                <p className="stat-number">
                  {bookings.filter((b) => b.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>

          <div className="dashboard-main">

            {/* Booking Form */}
            <section className="content-section">
              <h3>
                <i className="fas fa-edit"></i>
                Book a New Service
              </h3>

              <form className="booking-form" onSubmit={handleBookingSubmit}>
                <div className="form-group">
                  <label>Select Service *</label>
                  <select required value={bookingForm.service} onChange={(e) => setBookingForm({ ...bookingForm, service: e.target.value })}>
                    <option value="">Choose a service</option>
                    <option value="plumber">Plumber</option>
                    <option value="electrician">Electrician</option>
                    <option value="mechanic">Mechanic</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Describe Your Problem *</label>
                  <textarea required rows="4" placeholder="Tell us about the issue in detail..." value={bookingForm.problem} onChange={(e) => setBookingForm({ ...bookingForm, problem: e.target.value })} />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Date *</label>
                    <input type="date" required min={new Date().toISOString().split('T')[0]} value={bookingForm.date} onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })} />
                  </div>

                  <div className="form-group">
                    <label>Time *</label>
                    <select required value={bookingForm.time} onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}>
                      <option value="">Select time slot</option>
                      {['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'].map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Service Address *</label>
                  <textarea required rows="3" placeholder="Enter complete service location address with landmark..." value={bookingForm.address} onChange={(e) => setBookingForm({ ...bookingForm, address: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Contact Phone *</label>
                  <input type="tel" required pattern="\d{10}" placeholder="Enter your phone number" value={bookingForm.phone} onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Upload Problem Photo (Optional)</label>
                  <input type="file" accept="image/*" onChange={handlePhotoChange} />
                  <small style={{ color: '#64748b', marginTop: '5px' }}>Upload a photo to help us understand the issue better.</small>
                </div>

                <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                  {loading ? 'Booking...' : 'Book Service Now'}
                </button>
              </form>
            </section>

            {/* Booking List */}
            <section className="content-section">
              <h3>
                <i className="fas fa-clipboard-list"></i>
                My Bookings
              </h3>

              <div id="bookings-container">
                {bookings.filter((b) => b.status !== 'cancelled').length === 0 ? (
                  <p style={{ textAlign: 'center', color: '#666', marginTop: '20px' }}>No active bookings.</p>
                ) : (
                  bookings
                    .filter((b) => b.status !== 'cancelled')
                    .sort((a, b) => b.booking_id - a.booking_id)
                    .map((booking) => (
                      <div key={booking.booking_id} className={`booking-card ${booking.status === 'accepted' ? 'accepted-card' : ''}`}>
                        <div className="booking-header">
                          <h4>
                            <i className={`fas ${getServiceIcon(booking.service)}`}></i>
                            {booking.service.toUpperCase()}
                          </h4>
                          <span className={`badge badge-${booking.status}`}>
                            {booking.status === 'completed' ? 'Job Completed' : (booking.status === 'accepted' ? 'Accepted' : 'Pending')}
                          </span>
                        </div>

                        <div className="booking-body">
                          <p><strong>Problem:</strong> {booking.problem}</p>
                          {booking.problem_photo && (
                            <div className="problem-photo-container">
                              <img src={booking.problem_photo} alt="Problem" onClick={() => window.open(booking.problem_photo, '_blank')} />
                            </div>
                          )}
                          <p><strong>Time:</strong> {booking.date} at {booking.time}</p>

                          <div className="worker-details">
                            <p><strong>Worker:</strong> {booking.worker ? booking.worker.name : 'Waiting for worker...'}</p>
                            {booking.worker && (
                              <>
                                <p><i className="fas fa-phone"></i> <strong>Phone:</strong> {booking.worker.phone}</p>
                                <p><i className="fas fa-map-marker-alt"></i> <strong>Address:</strong> {booking.worker.address}</p>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="booking-actions">
                          {booking.status === 'pending' && (
                            <button onClick={() => handleCancelBooking(booking.booking_id)} className="btn btn-cancel">Cancel</button>
                          )}
                          {booking.status === 'accepted' && (
                            <button onClick={() => handleCompleteBooking(booking.booking_id, booking.worker?.id)} className="btn btn-complete">
                              <i className="fas fa-check-circle"></i> Mark as Done
                            </button>
                          )}
                        </div>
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

export default CustomerDashboard;