import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthAPI } from '../api/api';
import '../styles/auth.css';

const CustomerSignup = () => {
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    address: '', 
    password: '', 
    confirmPassword: '' 
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    setLoading(true);
    try {
      await AuthAPI.signup('customer', {
        full_name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        password: formData.password
      });
      alert("Registration successful! Please login.");
      navigate('/');
    } catch (error) {
      alert("Registration failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-page">
      <nav className="landing-nav">
        <Link to="/" className="nav-brand">
          <i className="fas fa-tools"></i> <span>Local Help Finder</span>
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/contact">Contact Us</Link>
        </div>
      </nav>

      <div className="auth-container">
        <div className="auth-left">
          <div>
            <div className="hero-badge">CUSTOMER PROGRAM</div>
            <h1>Local Help <span className="gradient-text">Finder</span></h1>
            <p className="tagline">Join thousands of satisfied customers</p>
            <p className="description">Create your account in seconds and get access to verified professionals.</p>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-box">
            <Link to="/" className="back-link">
              <i className="fas fa-arrow-left"></i> Back to Home
            </Link>

            <h2>Customer Sign Up</h2>
            <p className="subtitle">Create your account to get started</p>

            <form onSubmit={handleSignup}>
              <div className="form-group">
                <label><i className="fas fa-user"></i> Full Name *</label>
                <input 
                  type="text" 
                  placeholder="Enter your full name" 
                  required 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                />
              </div>

              <div className="form-group">
                <label><i className="fas fa-envelope"></i> Email Address *</label>
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  required 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                />
              </div>

              <div className="form-group">
                <label><i className="fas fa-phone"></i> Phone Number *</label>
                <input 
                  type="tel" 
                  placeholder="Enter your phone number" 
                  required 
                  minLength="10" 
                  maxLength={10} 
                  pattern="\d{10}" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                />
              </div>

              <div className="form-group">
                <label><i className="fas fa-map-marker-alt"></i> Complete Address *</label>
                <textarea 
                  placeholder="Enter your complete address" 
                  required 
                  rows="3"
                  value={formData.address} 
                  onChange={e => setFormData({...formData, address: e.target.value})}
                ></textarea>
              </div>

              <div className="form-group">
                <label><i className="fas fa-lock"></i> Password *</label>
                <input 
                  type="password" 
                  placeholder="Create a password (min 6 characters)" 
                  required 
                  minLength="6" 
                  value={formData.password} 
                  onChange={e => setFormData({...formData, password: e.target.value})} 
                />
              </div>

              <div className="form-group">
                <label><i className="fas fa-shield-alt"></i> Confirm Password *</label>
                <input 
                  type="password" 
                  placeholder="Re-enter your password" 
                  required 
                  minLength="6" 
                  value={formData.confirmPassword} 
                  onChange={e => setFormData({...formData, confirmPassword: e.target.value})} 
                />
              </div>

              <label className="checkbox">
                <input type="checkbox" required />
                <span>I agree to the Terms & Conditions</span>
              </label>

              <button type="submit" className="btn-primary-auth" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <div className="auth-footer">
              Already have an account? <Link to="/">Login</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerSignup;
