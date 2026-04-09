import React from 'react';
import { useInventory } from '../context/InventoryContext';

const Dashboard = () => {
  const { currentUser, userRole, products, loading } = useInventory();

  if (loading) return <div className="loading">Loading dashboard...</div>;

  const stats = {
    totalProducts: products.length,
    lowStock: products.filter(p => p.stock < 10).length,
    outOfStock: products.filter(p => p.stock === 0).length,
  };

  return (
    <div className="dashboard">
      <h1>Admin Dashboard - Welcome, {currentUser}</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h2>{stats.totalProducts}</h2>
          <p>Total Products</p>
        </div>
        <div className="stat-card warning">
          <h2>{stats.lowStock}</h2>
          <p>Low Stock</p>
        </div>
        <div className="stat-card danger">
          <h2>{stats.outOfStock}</h2>
          <p>Out of Stock</p>
        </div>
      </div>

      <div className="recent-products">
        <h3>Recent Products</h3>
        <div className="products-grid">
          {products.slice(0, 4).map(product => (
            <div key={product.id} className="product-card">
              <h4>{product.name}</h4>
              <p>Stock: {product.stock}</p>
              <p>Price: ${product.price}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-actions">
        <h3>Admin Actions</h3>
        <div className="action-buttons">
          <button>Add Product</button>
          <button>Manage Users</button>
          <button>Stock Report</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

