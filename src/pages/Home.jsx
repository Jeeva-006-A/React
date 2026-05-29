import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthAPI, AdminAPI } from '../api/api';
import '../styles/index.css';

const Home = () => {
  const [activeTab, setActiveTab] = useState('customer');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPassword, setCustomerPassword] = useState('');
  const [workerEmail, setWorkerEmail] = useState('');
  const [workerPassword, setWorkerPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === 'worker') {
      document.body.classList.add('worker-mode');
    } else {
      document.body.classList.remove('worker-mode');
    }
    return () => document.body.classList.remove('worker-mode');
  }, [activeTab]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
  };

  const handleCustomerLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      try {
        const response = await AuthAPI.login('customer', { email: customerEmail, password: customerPassword });
        localStorage.setItem('user_id', response.customer_id);
        localStorage.setItem('user_type', 'customer');
        localStorage.setItem('user_name', response.name);
        navigate('/customer-dashboard');
      } catch (customerError) {
        // Check for admin login
        try {
          const adminResponse = await AdminAPI.login(customerEmail, customerPassword);
          localStorage.setItem('admin_user', adminResponse.username);
          localStorage.setItem('user_type', 'admin');
          navigate('/admin-dashboard');
        } catch (adminError) {
          throw customerError; // Throw original if admin also fails
        }
      }
    } catch (error) {
      alert('Login failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWorkerLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await AuthAPI.login('worker', { email: workerEmail, password: workerPassword });
      localStorage.setItem('user_id', response.worker_id);
      localStorage.setItem('user_type', 'worker');
      localStorage.setItem('user_name', response.name);
      localStorage.setItem('worker_category', response.category);
      localStorage.setItem('worker_status', response.status);
      navigate('/worker-dashboard');
    } catch (error) {
      alert('Login failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-landing">
      <nav className="landing-nav">
        <Link to="/" className="nav-brand">
          <i className="fas fa-tools"></i> <span>Local Help Finder</span>
        </Link>
        <div className="nav-links">
          <Link to="/" className="active">Home</Link>
          <Link to="/contact">Contact Us</Link>
        </div>
      </nav>

      <div className="left-section">
        <div className="hero-content">
          <div className="hero-badge">
            PRO-GRADE HOME SOLUTIONS
          </div>
          <h1>Quality <span className="gradient-text">help</span> when you need it.</h1>
          <p className="description">
            A secure and stable platform connecting you with verified local professionals for all home maintenance
            requirements.
          </p>

          <div className="features-mini">
            <div className="feature-item">
              <i className="fas fa-check-circle"></i>
              <span>Verified Professionals</span>
            </div>
            <div className="feature-item">
              <i className="fas fa-lock"></i>
              <span>Secure Ecosystem</span>
            </div>
            <div className="feature-item">
              <i className="fas fa-star"></i>
              <span>Top-Rated Talent</span>
            </div>
            <div className="feature-item">
              <i className="fas fa-bolt"></i>
              <span>Express Availability</span>
            </div>
          </div>
        </div>
      </div>

      <div className="right-section">
        <div className="login-box">
          <div className="login-header">
            <h2>Secure Login</h2>
            <p className="subtitle">Access your professional dashboard</p>
          </div>

          <div className="auth-tabs">
            <button 
              className={`auth-tab ${activeTab === 'customer' ? 'active' : ''}`} 
              onClick={() => handleTabSwitch('customer')}
            >
              <i className="fas fa-user-circle"></i> Customer
            </button>
            <button 
              className={`auth-tab ${activeTab === 'worker' ? 'active' : ''}`} 
              onClick={() => handleTabSwitch('worker')}
            >
              <i className="fas fa-toolbox"></i> Worker
            </button>
          </div>

          {activeTab === 'customer' && (
            <div className="tab-content active">
              <form onSubmit={handleCustomerLogin}>
                <div className="form-group">
                  <label><i className="fas fa-envelope"></i> Email or Username</label>
                  <input 
                    type="text" 
                    value={customerEmail} 
                    onChange={(e) => setCustomerEmail(e.target.value)} 
                    placeholder="e.g. j.doe@example.com" 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label><i className="fas fa-lock"></i> Password</label>
                  <input 
                    type="password" 
                    value={customerPassword} 
                    onChange={(e) => setCustomerPassword(e.target.value)} 
                    placeholder="••••••••" 
                    required 
                    minLength="6" 
                  />
                </div>
                <button className="btn-primary-login" disabled={loading}>
                  {loading ? 'Logging in...' : 'Login as Customer'}
                </button>
              </form>
              <div className="auth-footer">
                No account? <Link to="/customer-signup">Register now</Link>
              </div>
            </div>
          )}

          {activeTab === 'worker' && (
            <div className="tab-content active">
              <form onSubmit={handleWorkerLogin}>
                <div className="form-group">
                  <label><i className="fas fa-briefcase"></i> Work Identity</label>
                  <input 
                    type="email" 
                    value={workerEmail} 
                    onChange={(e) => setWorkerEmail(e.target.value)} 
                    placeholder="work.email@domain.com" 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label><i className="fas fa-shield-alt"></i> Security Key</label>
                  <input 
                    type="password" 
                    value={workerPassword} 
                    onChange={(e) => setWorkerPassword(e.target.value)} 
                    placeholder="6-digit unique key" 
                    required 
                    minLength="6" 
                    maxLength={6} 
                  />
                </div>
                <button className="btn-primary-login" disabled={loading}>
                  {loading ? 'Logging in...' : 'Login as Worker'}
                </button>
              </form>
              <div className="auth-footer">
                Partner Program? <Link to="/worker-signup">Join our team</Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
