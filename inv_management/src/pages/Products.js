import React from 'react';
import Table from '../components/Table';
import { useInventory } from '../context/InventoryContext';

const Products = () => {
  const { products } = useInventory();

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'price', label: 'Price' },
    { key: 'stock', label: 'Stock' },
    { key: 'category', label: 'Category' },
  ];

  return (
    <div className="products-page">
      <h1>Products</h1>
      <Table columns={columns} data={products} />
    </div>
  );
};

export default Products;

