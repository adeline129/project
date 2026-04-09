import React from 'react';
import { useInventory } from '../context/InventoryContext';

const UserDashboard = () => {
  const { products, loading } = useInventory();

  if (loading) return <div>Loading...</div>;

  const stats = {
    totalProducts: products.length,
    lowStock: products.filter(p => p.stock < 10).length,
  };

  return (
    <div className="dashboard">
      <h1>User Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h2>{stats.totalProducts}</h2>
          <p>Total Products</p>
        </div>
        <div className="stat-card warning">
          <h2>{stats.lowStock}</h2>
          <p>Low Stock</p>
        </div>
      </div>
      <div className="recent-activity">
        <h3>Your Recent Activity</h3>
        <p>View products and request stock updates (admin approval required).</p>
      </div>
    </div>
  );
};

export default UserDashboard;

