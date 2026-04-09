import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`}>
      <button className="toggle-btn" onClick={toggleSidebar}>
        ☰
      </button>
      <ul>
        <li><Link to="/dashboard">📊 Dashboard</Link></li>
        <li><Link to="/products">📦 Products</Link></li>
        <li><Link to="/add-product">➕ Add Product</Link></li>
        <li><Link to="/stock-in">📥 Stock In</Link></li>
        <li><Link to="/stock-out">📤 Stock Out</Link></li>
      </ul>
    </div>
  );
};

export default Sidebar;

