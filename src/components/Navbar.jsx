import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="landing-nav">
      <Link to="/" className="nav-brand">
        <i className="fas fa-tools"></i> <span>Local Help Finder</span>
      </Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/contact">Contact Us</Link>
      </div>
    </nav>
  );
};

export default Navbar;
