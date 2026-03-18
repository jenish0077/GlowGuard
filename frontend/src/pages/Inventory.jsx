import React, { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import Input from '../components/Input';
import { useForm } from 'react-hook-form';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setImageFile(null);
    reset({ name: '', brand: '', category: '', price: '', stock: '', description: '', imageUrl: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setImageFile(null);
    setValue('name', product.name);
    setValue('brand', product.brand);
    setValue('category', product.category);
    setValue('price', product.price);
    setValue('stock', product.stock);
    setValue('description', product.description || '');
    setValue('imageUrl', product.imageUrl || '');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    reset();
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== null) {
          formData.append(key, data[key]);
        }
      });
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, formData);
      } else {
        await api.post('/products', formData);
      }
      fetchProducts();
      closeModal();
    } catch (error) {
      console.error('Failed to save product', error);
      alert('Error saving product');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchProducts();
      } catch (error) {
        console.error('Failed to delete product', error);
        alert('Error deleting product');
      }
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary)' }}>Cosmetics Inventory</h1>
          <p style={{ color: 'var(--text-light)' }}>Manage your products and stock levels.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Add Product
        </button>
      </div>

      {loading ? (
        <p>Loading inventory...</p>
      ) : (
        <div className="card" style={{ padding: '0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(212, 163, 115, 0.1)' }}>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-main)', fontWeight: 600 }}>Image</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-main)', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-main)', fontWeight: 600 }}>Brand</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-main)', fontWeight: 600 }}>Category</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-main)', fontWeight: 600 }}>Price</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-main)', fontWeight: 600 }}>Stock</th>
                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-main)', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
                    No products found. Add some to your inventory!
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id} style={{ borderBottom: '1px solid rgba(40, 54, 24, 0.1)' }}>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <img 
                        src={product.imageUrl ? (product.imageUrl.startsWith('http') ? product.imageUrl : `http://localhost:4000${product.imageUrl}`) : 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=100'} 
                        alt={product.name} 
                        style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} 
                      />
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>{product.name}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>{product.brand}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--text-main)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.85rem' }}>
                        {product.category}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>${product.price.toFixed(2)}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{ 
                        color: product.stock === 0 ? 'var(--accent)' : product.stock < 10 ? '#d97706' : 'var(--text-main)',
                        fontWeight: 600
                      }}>
                        {product.stock}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => openEditModal(product)} className="btn btn-outline" style={{ padding: '0.4rem', borderRadius: 'var(--radius-sm)' }}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(product._id)} className="btn btn-danger" style={{ padding: '0.4rem', borderRadius: 'var(--radius-sm)' }}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for Add / Edit Product */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card animate-fade-in" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', color: 'var(--primary)' }}>
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <Input 
                  id="name" label="Product Name" placeholder="e.g. Matte Lipstick"
                  {...register('name', { required: 'Name is required' })}
                  error={errors.name?.message}
                />
                <Input 
                  id="brand" label="Brand" placeholder="e.g. Fenty Beauty"
                  {...register('brand', { required: 'Brand is required' })}
                  error={errors.brand?.message}
                />
                <Input 
                  id="category" label="Category" placeholder="e.g. Lips"
                  {...register('category', { required: 'Category is required' })}
                  error={errors.category?.message}
                />
                <Input 
                  id="price" label="Price ($)" type="number" step="0.01" min="0"
                  {...register('price', { required: 'Price is required', valueAsNumber: true })}
                  error={errors.price?.message}
                />
                <Input 
                  id="stock" label="Stock Quantity" type="number" min="0"
                  {...register('stock', { required: 'Stock is required', valueAsNumber: true })}
                  error={errors.stock?.message}
                />
                <Input 
                  id="imageUrl" label="Image URL (optional)" placeholder="https://..."
                  {...register('imageUrl')}
                />
              </div>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label htmlFor="imageFile" className="form-label">Or Upload Image</label>
                <input 
                  type="file" 
                  id="imageFile"
                  accept="image/*"
                  className="form-input"
                  style={{ padding: '0.4rem' }}
                  onChange={(e) => setImageFile(e.target.files[0])}
                />
              </div>

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label htmlFor="description" className="form-label">Description (optional)</label>
                <textarea 
                  id="description"
                  className="form-input"
                  style={{ minHeight: '100px', resize: 'vertical' }}
                  {...register('description')}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={closeModal} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Update Product' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
