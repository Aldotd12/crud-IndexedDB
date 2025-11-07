import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db.js'; 
import ImagenEditar from './assets/boton-editar.png';
import ImagenBorrar from './assets/borrar.png'; 

import './App.css'; 

const initialFormState = {
  code: '',
  description: '',
  brand: '',
  price: null,
  stock: null,
};

function App() {
  const allProducts = useLiveQuery(() => db.products.toArray(), []);
  
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value 
    }));
  };
  const resetForm = () => {
    setFormData(initialFormState);
    setEditingId(null);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const productData = {
      ...formData,
      price: parseFloat(formData.price) || 0,
      stock: parseInt(formData.stock) || 0
    };

    try {
      if (editingId) {
        await db.products.update(editingId, productData);
      } else {
        await db.products.add({ ...productData, createdAt: new Date() });
      }
      resetForm();
    } catch (error) {
      console.error('Error al guardar el producto:', error);
    }
  };

  const deleteProduct = async (id) => {
    if (window.confirm('¿Seguro que quieres borrar este producto?')) {
      await db.products.delete(id);
    }
  };

  const startEditing = (product) => {
    setEditingId(product.id);
    const { code, description, brand, price, stock } = product;
    setFormData({ code, description, brand, price, stock });
  };
  
  return (
    <div className="container">
      <h1>Formulario</h1>
      
      <form onSubmit={handleSubmit} className="form">
        <h3>{editingId ? 'Editar Producto' : 'Agregar Nuevo Producto'}</h3>
        
        <input name="code" type="text" placeholder="Código" value={formData.code} onChange={handleInputChange} required />
        <input name="description" type="text" placeholder="Descripción" value={formData.description} onChange={handleInputChange} required />
        <input name="brand" type="text" placeholder="Marca" value={formData.brand} onChange={handleInputChange} />
        <input name="price" type="number" placeholder="Precio" step="0.01" value={formData.price} onChange={handleInputChange} required />
        <input name="stock" type="number" placeholder="Stock" step="1" value={formData.stock} onChange={handleInputChange} required />
        
        <button type="submit">
          {editingId ? 'Actualizar' : 'Agregar'}
        </button>
        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancelar
          </button>
        )}
      </form>
      <h2>Inventario de Productos</h2>
      
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Código</th>
            <th>Descripción</th>
            <th>Marca</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {allProducts?.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.code}</td>
              <td>{product.description}</td>
              <td>{product.brand}</td>
              <td>${product.price.toFixed(2)}</td>
              <td>{product.stock}</td>
              <td>
                <button onClick={() => startEditing(product)} className="icon-btn">
                  <img src={ImagenEditar} alt="Editar" />
                </button>
                <button onClick={() => deleteProduct(product.id)} className="icon-btn">
                  <img src={ImagenBorrar} alt="Borrar" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;