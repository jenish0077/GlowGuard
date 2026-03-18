import React, { useState, useEffect } from 'react';
import api from '../api';
import { ShoppingCart, Plus, Minus, Trash2, Printer } from 'lucide-react';

const Billing = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [checkoutComplete, setCheckoutComplete] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProducts();
  }, []);

  const addToCart = (product) => {
    if (checkoutComplete) setCheckoutComplete(false);
    if (product.stock === 0) return;
    setCart(prev => {
      const existing = prev.find(item => item.product._id === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => item.product._id === product._id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1, price: product.price }];
    });
  };

  const updateQuantity = (productId, delta) => {
    if (checkoutComplete) setCheckoutComplete(false);
    setCart(prev => prev.map(item => {
      if (item.product._id === productId) {
        const newQty = item.quantity + delta;
        if (newQty > 0 && newQty <= item.product.stock) return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (productId) => {
    if (checkoutComplete) setCheckoutComplete(false);
    setCart(prev => prev.filter(item => item.product._id !== productId));
  };

  const handleNewTransaction = () => {
    setCart([]);
    setCheckoutComplete(false);
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    try {
      await Promise.all(cart.map(item => 
        api.post('/sales', {
          productId: item.product._id,
          quantity: item.quantity,
          paymentMethod
        })
      ));
      setCheckoutComplete(true);
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      console.error(err);
      alert('Error during checkout.');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }} className="hide-on-print">
        <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-md)', color: 'var(--primary)' }}>
          <ShoppingCart size={32} />
        </div>
        <div>
          <h1 style={{ fontSize: '2rem', color: 'var(--primary)' }}>Billing & POS</h1>
          <p style={{ color: 'var(--text-light)' }}>Create bills and checkout customers quickly.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1.5fr) minmax(350px, 1fr)', gap: '2rem' }}>
        {/* Left: Product Selection */}
        <div className="card hide-on-print" style={{ height: '70vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <input 
            type="text" 
            placeholder="Search products to add to cart..." 
            className="form-input" 
            style={{ marginBottom: '1.5rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', paddingRight: '0.5rem' }}>
            {filteredProducts.map(p => (
              <div 
                key={p._id} 
                className="card" 
                style={{ padding: '1rem', cursor: p.stock > 0 ? 'pointer' : 'not-allowed', opacity: p.stock > 0 ? 1 : 0.5, border: '1px solid var(--border)', textAlign: 'center', transition: 'transform 0.1s' }}
                onClick={() => addToCart(p)}
                onMouseEnter={e => p.stock > 0 && (e.currentTarget.style.transform = 'scale(1.02)')}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              >
                <div style={{ height: '80px', width: '80px', margin: '0 auto 1rem', borderRadius: '50%', overflow: 'hidden', backgroundColor: 'var(--surface)' }}>
                  <img 
                    src={p.imageUrl ? (p.imageUrl.startsWith('http') ? p.imageUrl : `http://localhost:4000${p.imageUrl}`) : 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=100'}
                    alt={p.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</h4>
                <div style={{ fontWeight: 700, color: 'var(--secondary-dark)', marginBottom: '0.5rem' }}>${p.price.toFixed(2)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Stock: {p.stock}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Cart / Bill */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>Current Bill</h2>
            <button className="btn btn-outline hide-on-print" onClick={() => window.print()} style={{ padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Printer size={16} /> Print
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-light)', marginTop: '3rem' }}>Cart is empty</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ color: 'var(--text-light)', fontSize: '0.85rem', borderBottom: '1px solid var(--border)' }}>
                    <th style={{ paddingBottom: '0.5rem' }}>Item</th>
                    <th style={{ paddingBottom: '0.5rem', textAlign: 'center' }}>Qty</th>
                    <th style={{ paddingBottom: '0.5rem', textAlign: 'right' }}>Price</th>
                    <th className="hide-on-print"></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map(item => (
                    <tr key={item.product._id} style={{ borderBottom: '1px solid rgba(40, 54, 24, 0.05)' }}>
                      <td style={{ padding: '1rem 0' }}>
                        <div style={{ fontWeight: 500, fontSize: '0.9rem', color: 'var(--text-main)' }}>{item.product.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>${item.price.toFixed(2)}</div>
                      </td>
                      <td style={{ padding: '1rem 0', textAlign: 'center' }}>
                        <div className="hide-on-print" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius-sm)', padding: '0.2rem' }}>
                          <button onClick={() => updateQuantity(item.product._id, -1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-main)' }}><Minus size={14} /></button>
                          <span style={{ fontSize: '0.9rem', minWidth: '1.5rem', userSelect: 'none' }}>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.product._id, 1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-main)' }}><Plus size={14} /></button>
                        </div>
                        <span className="print-only" style={{ display: 'none' }}>{item.quantity}</span>
                      </td>
                      <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 600, color: 'var(--secondary)' }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </td>
                      <td className="hide-on-print" style={{ padding: '1rem 0', textAlign: 'right' }}>
                        <button onClick={() => removeFromCart(item.product._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)' }}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px dashed var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', color: 'var(--text-light)' }}>
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-light)' }}>
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            
            <div className="hide-on-print" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
              <select className="form-input" style={{ flex: 1 }} value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="online">Online Transfer</option>
              </select>
            </div>

            {!checkoutComplete ? (
              <button className="btn btn-primary hide-on-print" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }} onClick={handleCheckout} disabled={cart.length === 0}>
                Complete Purchase
              </button>
            ) : (
              <div className="hide-on-print" style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                <div style={{ textAlign: 'center', color: 'var(--secondary)', fontWeight: 600, marginBottom: '0.5rem' }}>
                  Sale Successfully Recorded!
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button className="btn btn-outline" style={{ flex: 1, padding: '1rem' }} onClick={() => window.print()}>
                    <Printer size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Print Bill
                  </button>
                  <button className="btn btn-primary" style={{ flex: 1, padding: '1rem' }} onClick={handleNewTransaction}>
                    New Transaction
                  </button>
                </div>
              </div>
            )}
            <div className="print-only" style={{ display: 'none', textAlign: 'center', marginTop: '2rem', fontSize: '0.85rem', color: 'var(--text-light)' }}>
              Thank you for shopping at GlowGuard! <br/> <strong>Total: ${total.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>
      
      {/* CSS to handle printing via a global style tag for simplicity */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { background: white; margin: 0; padding: 0; }
          .hide-on-print { display: none !important; }
          .print-only { display: block !important; }
          .card { box-shadow: none !important; border: none !important; padding: 0 !important; }
          .container { padding: 0 !important; max-width: 100% !important; }
          nav { display: none !important; }
        }
      `}} />
    </div>
  );
};

export default Billing;
