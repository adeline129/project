import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';

const StockOut = () => {
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const { products, updateStock } = useInventory();

  const handleSubmit = (e) => {
    e.preventDefault();
    const product = products.find(p => p.id === parseInt(productId));
    if (product && product.stock >= parseInt(quantity)) {
      updateStock(productId, product.stock - parseInt(quantity));
      setProductId('');
      setQuantity('');
    } else {
      alert('Insufficient stock!');
    }
  };

  return (
    <div className="stock-out-page">
      <h1>Stock Out</h1>
      <form onSubmit={handleSubmit}>
        <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
          <option value="">Select Product</option>
          {products.map(p => (
            <option key={p.id} value={p.id}>{p.name} (Current: {p.stock})</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Quantity to remove"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />
        <button type="submit">Remove Stock</button>
      </form>
    </div>
  );
};
export default StockOut;