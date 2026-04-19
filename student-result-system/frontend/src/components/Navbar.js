import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaGraduationCap, FaTachometerAlt, FaUsers, FaClipboardList } from 'react-icons/fa';

export default function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        <div className="brand-icon">🎓</div>
        <h1>Result<span>Pro</span></h1>
      </NavLink>

      <div className="navbar-links">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <FaTachometerAlt /> Dashboard
        </NavLink>
        <NavLink
          to="/students"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <FaUsers /> Students
        </NavLink>
        <NavLink
          to="/results"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          <FaClipboardList /> Results
        </NavLink>
      </div>
    </nav>
  );
}
