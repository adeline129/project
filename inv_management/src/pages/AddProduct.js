import React, { useState, useContext } from 'react';
import { useInventory } from '../context/InventoryContext';

const AddProduct = () => {
  const [formData, setFormData] = useState({ name: '', price: '', stock: '', category: '' });
const { addProduct, userRole } = useInventory();
if (userRole !== 'admin') return <div>Admin only</div>;

  const handleSubmit = (e) => {
    e.preventDefault();
    addProduct(formData);
    setFormData({ name: '', price: '', stock: '', category: '' });
  };

  return (
    <div className="add-product-page">
      <h1>Add New Product</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Product Name"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
        />
        <input
          type="number"
          placeholder="Price"
          value={formData.price}
          onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
        />
        <input
          type="number"
          placeholder="Stock"
          value={formData.stock}
          onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value) || 0})}
        />
        <input
          type="text"
          placeholder="Category"
          value={formData.category}
          onChange={(e) => setFormData({...formData, category: e.target.value})}
        />
        <button type="submit">Add Product</button>
      </form>
    </div>
  );
};

export default AddProduct;

