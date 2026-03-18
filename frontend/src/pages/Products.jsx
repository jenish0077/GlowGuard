import React, { useState, useEffect } from 'react';
import api from '../api';
import { Search } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary)' }}>Cosmetic Collection</h1>
          <p style={{ color: 'var(--text-light)' }}>Explore our luxurious range of products.</p>
        </div>
        <div style={{ position: 'relative', width: '300px' }}>
          <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} size={18} />
          <input 
            type="text" 
            placeholder="Search products..." 
            className="form-input" 
            style={{ paddingLeft: '2.5rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <p>Loading collection...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
          {filteredProducts.map(product => (
            <div key={product._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem', transition: 'transform 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ position: 'relative', paddingBottom: '100%', borderRadius: 'var(--radius-md)', overflow: 'hidden', backgroundColor: 'var(--surface)' }}>
                <img 
                  src={product.imageUrl ? (product.imageUrl.startsWith('http') ? product.imageUrl : `http://localhost:4000${product.imageUrl}`) : 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400'}
                  alt={product.name}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                 />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', fontWeight: 600, marginBottom: '0.2rem' }}>{product.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', fontWeight: 500 }}>{product.brand}</p>
                  </div>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--secondary-dark)' }}>${product.price.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <span style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--text-main)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600 }}>
                    {product.category}
                  </span>
                  <span style={{ color: product.stock > 0 ? 'var(--text-light)' : 'var(--accent)', fontSize: '0.8rem', fontWeight: 500 }}>
                    {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                  </span>
                </div>
                {product.description && (
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.5, borderTop: '1px solid var(--border)', paddingTop: '1rem', fontStyle: 'italic' }}>
                    "{product.description}"
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;
