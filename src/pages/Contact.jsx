import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ContactAPI } from '../api/api';
import '../styles/contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    subject: '', 
    message: '' 
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.classList.add('contact-mode');
    return () => document.body.classList.remove('contact-mode');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ContactAPI.sendMessage(formData);
      alert('Message sent successfully! We will get back to you soon.');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      alert('Failed to send message: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">
      <nav className="navbar">
        <div className="container">
          <div className="navbar-content">
            <div className="navbar-brand">
              <i className="fas fa-tools"></i> Local Help Finder
            </div>
            <div className="navbar-menu">
              <Link to="/">Home</Link>
              <Link to="/contact" className="active">Contact</Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="contact-hero">
        <div className="container">
          <h1>Contact Us</h1>
          <p>Have a question? We’d love to hear from you.</p>
        </div>
      </div>

      <div className="contact-container">
        <div className="container">
          <div className="info-section">
            <div className="info-card">
              <div className="info-icon"><i className="fas fa-phone"></i></div>
              <h3>Phone</h3>
              <p>+91 98765 43210</p>
              <small>Mon - Sat | 9 AM - 8 PM</small>
            </div>
            <div className="info-card">
              <div className="info-icon"><i className="fas fa-envelope"></i></div>
              <h3>Email</h3>
              <p>support@LocalHelpFinder.com</p>
              <small>Reply within 24 hours</small>
            </div>
            <div className="info-card">
              <div className="info-icon"><i className="fas fa-location-dot"></i></div>
              <h3>Address</h3>
              <p>123, MG Road</p>
              <p>Chennai, Tamil Nadu</p>
            </div>
          </div>

          <div className="form-container">
            <h2>Send Message</h2>
            <p className="form-subtitle">Fill the form and we’ll contact you soon</p>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label><i className="fas fa-user"></i> Full Name *</label>
                  <input 
                    type="text" 
                    placeholder="e.g. John Doe" 
                    required 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                  />
                </div>
                <div className="form-group">
                  <label><i className="fas fa-envelope"></i> Email Address *</label>
                  <input 
                    type="email" 
                    placeholder="e.g. john@example.com" 
                    required 
                    value={formData.email} 
                    onChange={e => setFormData({...formData, email: e.target.value})} 
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label><i className="fas fa-phone"></i> Phone Number *</label>
                  <input 
                    type="tel" 
                    placeholder="e.g. 98765 43210" 
                    required 
                    value={formData.phone} 
                    onChange={e => setFormData({...formData, phone: e.target.value})} 
                  />
                </div>
                <div className="form-group">
                  <label><i className="fas fa-tag"></i> Subject *</label>
                  <select 
                    required 
                    value={formData.subject} 
                    onChange={e => setFormData({...formData, subject: e.target.value})}
                  >
                    <option value="" disabled>Select subject</option>
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Booking Issue">Booking Issue</option>
                    <option value="Payment Issue">Payment Issue</option>
                    <option value="Worker Registration">Worker Registration</option>
                    <option value="Feedback">Feedback</option>
                    <option value="Complaint">Complaint</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label><i className="fas fa-comment-alt"></i> Message *</label>
                <textarea 
                  rows="5" 
                  placeholder="How can we help you today?" 
                  required 
                  value={formData.message} 
                  onChange={e => setFormData({...formData, message: e.target.value})}
                ></textarea>
              </div>
              <button type="submit" className="btn-submit" disabled={loading}>
                <i className="fas fa-paper-plane"></i> {loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="container">
          <p>© 2025 Local Help Finder . All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Contact;
