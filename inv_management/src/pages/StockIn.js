import React, { useState, useContext } from 'react';
import { useInventory } from '../context/InventoryContext';

const StockIn = () => {
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const { products, updateStock } = useInventory();

  const handleSubmit = (e) => {
    e.preventDefault();
    const product = products.find(p => p.id === parseInt(productId));
    if (product) {
      updateStock(productId, product.stock + parseInt(quantity));
      setProductId('');
      setQuantity('');
    }
  };

  return (
    <div className="stock-in-page">
      <h1>Stock In</h1>
      <form onSubmit={handleSubmit}>
        <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
          <option value="">Select Product</option>
          {products.map(p => (
            <option key={p.id} value={p.id}>{p.name} (Current: {p.stock})</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Quantity to add"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />
        <button type="submit">Add Stock</button>
      </form>
    </div>
  );
};

export default StockIn;