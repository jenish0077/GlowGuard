import React, { useState, useEffect } from 'react';
import api from '../api';
import { useForm } from 'react-hook-form';
import Input from '../components/Input';
import { ShoppingCart } from 'lucide-react';

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();
  
  // Watch product and quantity to compute total dynamically
  const watchProductId = watch('productId');
  const watchQuantity = watch('quantity', 1);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [prodRes, sellRes] = await Promise.all([
        api.get('/products'),
        api.get('/sales')
      ]);
      setProducts(prodRes.data);
      setSales(sellRes.data);
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const onSubmit = async (data) => {
    try {
      await api.post('/sales', {
        productId: data.productId,
        quantity: parseInt(data.quantity),
        paymentMethod: data.paymentMethod
      });
      alert('Sale recorded successfully!');
      reset({ productId: '', quantity: 1, paymentMethod: 'cash' });
      fetchInitialData(); // Refresh to update stocks and sales history
    } catch (error) {
      console.error('Failed to record sale', error);
      alert(error.response?.data?.message || 'Error recording sale');
    }
  };

  const selectedProduct = products.find(p => p._id === watchProductId);
  const estimatedTotal = selectedProduct ? selectedProduct.price * (watchQuantity || 1) : 0;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
          <ShoppingCart size={32} />
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary)' }}>Sales Point</h1>
          <p style={{ color: 'var(--text-light)' }}>Record transactions and view sales history.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Record Sale Form */}
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>New Transaction</h2>
          <form onSubmit={handleSubmit(onSubmit)}>
            
            <div className="form-group">
              <label htmlFor="productId" className="form-label">Select Product</label>
              <select 
                id="productId" 
                className="form-input" 
                {...register('productId', { required: 'Product is required' })}
              >
                <option value="">-- Choose Cosmetic --</option>
                {products.map(product => (
                  <option key={product._id} value={product._id} disabled={product.stock === 0}>
                     {product.name} ({product.brand}) - ${product.price} {product.stock === 0 ? '[OUT OF STOCK]' : `[In Stock: ${product.stock}]`}
                  </option>
                ))}
              </select>
              {errors.productId && <span style={{ color: 'var(--accent)', fontSize: '0.85rem' }}>{errors.productId.message}</span>}
            </div>

            <Input 
              id="quantity" 
              label="Quantity" 
              type="number" 
              min="1"
              {...register('quantity', { 
                required: 'Quantity is required', 
                min: { value: 1, message: 'Minimum 1' },
                validate: value => {
                  if (selectedProduct && value > selectedProduct.stock) {
                    return `Only ${selectedProduct.stock} left in stock`;
                  }
                  return true;
                }
              })}
              error={errors.quantity?.message}
            />

            <div className="form-group">
              <label htmlFor="paymentMethod" className="form-label">Payment Method</label>
              <select id="paymentMethod" className="form-input" {...register('paymentMethod')}>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="online">Online Transfer</option>
              </select>
            </div>

            <div style={{ margin: '1.5rem 0', padding: '1rem', backgroundColor: 'var(--secondary-light)', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
              <span style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Estimated Total</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--secondary)' }}>
                ${estimatedTotal.toFixed(2)}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.75rem' }} disabled={loading || !selectedProduct}>
              Complete Sale
            </button>
          </form>
        </div>

        {/* Sales History */}
        <div className="card" style={{ padding: '0', overflowX: 'auto', alignSelf: 'start' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>Recent Sales</h2>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'rgba(212, 163, 115, 0.1)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-main)' }}>Item</th>
                <th style={{ padding: '1rem', color: 'var(--text-main)' }}>Qty</th>
                <th style={{ padding: '1rem', color: 'var(--text-main)' }}>Total</th>
                <th style={{ padding: '1rem', color: 'var(--text-main)' }}>Method</th>
                <th style={{ padding: '1rem', color: 'var(--text-main)' }}>Staff</th>
              </tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
                    No sales recorded yet.
                  </td>
                </tr>
              ) : (
                [...sales].reverse().slice(0, 10).map((sale) => (
                  <tr key={sale._id} style={{ borderBottom: '1px solid rgba(40, 54, 24, 0.1)' }}>
                    <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <img 
                        src={sale.product?.imageUrl ? (sale.product.imageUrl.startsWith('http') ? sale.product.imageUrl : `http://localhost:4000${sale.product.imageUrl}`) : 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=100'} 
                        alt={sale.product?.name || 'Item'} 
                        style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} 
                      />
                      <div>
                        <div style={{ fontWeight: 500 }}>{sale.product?.name || 'Unknown Item'}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>{new Date(sale.createdAt).toLocaleDateString()}</div>
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>{sale.quantity}</td>
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--secondary)' }}>${sale.totalPrice.toFixed(2)}</td>
                    <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{sale.paymentMethod}</td>
                    <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{sale.soldBy?.name || 'Unknown'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sales;
