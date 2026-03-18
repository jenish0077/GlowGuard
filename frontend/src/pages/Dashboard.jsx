import React, { useContext, useEffect, useState, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Package, DollarSign, TrendingUp } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  BarChart, Bar,
} from 'recharts';

// Color palette matching the app's design system
const COLORS = {
  primary: '#d4a373',
  primaryLight: '#e6ccb2',
  secondary: '#ccd5ae',
  secondaryDark: '#606c38',
  accent: '#bc4749',
  background: '#fefae0',
  textMain: '#283618',
  textLight: '#606c38',
};

const PIE_COLORS = ['#d4a373', '#ccd5ae', '#bc4749', '#606c38', '#dda15e', '#e9edc9', '#a43a3c', '#8d6e63'];

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, sellRes] = await Promise.all([
          api.get('/products'),
          api.get('/sales')
        ]);
        setProducts(prodRes.data);
        setSales(sellRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Stat card data
  const stats = useMemo(() => ({
    products: products.length,
    sales: sales.length,
    revenue: sales.reduce((acc, curr) => acc + curr.totalPrice, 0),
  }), [products, sales]);

  // 1. Sales Trend — last 7 days
  const salesTrendData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      days.push(d);
    }
    return days.map((day) => {
      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);
      const daySales = sales.filter(s => {
        const saleDate = new Date(s.createdAt);
        return saleDate >= day && saleDate < nextDay;
      });
      return {
        name: day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        revenue: parseFloat(daySales.reduce((acc, s) => acc + s.totalPrice, 0).toFixed(2)),
        sales: daySales.length,
      };
    });
  }, [sales]);

  // 2. Product Categories
  const categoryData = useMemo(() => {
    const map = {};
    products.forEach(p => {
      const cat = p.category || 'Uncategorized';
      map[cat] = (map[cat] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [products]);

  // 3. Payment Methods
  const paymentData = useMemo(() => {
    const map = { cash: 0, card: 0, online: 0 };
    sales.forEach(s => {
      const method = s.paymentMethod || 'cash';
      map[method] = (map[method] || 0) + 1;
    });
    return Object.entries(map)
      .filter(([, v]) => v > 0)
      .map(([name, count]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        count,
      }));
  }, [sales]);

  // 4. Top Selling Products (by quantity)
  const topProductsData = useMemo(() => {
    const map = {};
    sales.forEach(s => {
      const productName = s.product?.name || 'Unknown';
      map[productName] = (map[productName] || 0) + s.quantity;
    });
    return Object.entries(map)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [sales]);

  // Shared chart card style
  const chartCard = {
    backgroundColor: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-md)',
    padding: '1.5rem',
    border: '1px solid rgba(221, 161, 94, 0.2)',
  };

  const chartTitle = {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: COLORS.textMain,
    marginBottom: '1rem',
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: '0.75rem 1rem',
        boxShadow: 'var(--shadow-md)',
        fontSize: '0.85rem',
      }}>
        <p style={{ fontWeight: 600, marginBottom: '0.25rem', color: COLORS.textMain }}>{label}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }}>
            {entry.name}: {entry.name === 'revenue' ? `$${entry.value}` : entry.value}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 0' }}>
      <h1 style={{ marginBottom: '0.5rem', color: 'var(--text-main)', fontSize: '2rem' }}>
        Welcome back, {user?.name?.split(' ')[0]} 👋
      </h1>
      <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>
        Here is a quick overview of your cosmetic store.
      </p>

      {loading ? (
        <p>Loading stats...</p>
      ) : (
        <>
          {/* Stats Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <Package size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontWeight: 500 }}>Total Products</h3>
                <p style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>{stats.products}</p>
              </div>
            </div>

            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ backgroundColor: 'var(--secondary-light)', color: 'var(--secondary)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <TrendingUp size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontWeight: 500 }}>Total Sales</h3>
                <p style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>{stats.sales}</p>
              </div>
            </div>

            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ backgroundColor: 'rgba(188, 71, 73, 0.1)', color: 'var(--accent)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <DollarSign size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '0.9rem', color: 'var(--text-light)', fontWeight: 500 }}>Total Revenue</h3>
                <p style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>${stats.revenue.toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Charts Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>

            {/* Sales Trend Line Chart */}
            <div style={chartCard}>
              <h3 style={chartTitle}>📈 Sales Trend (Last 7 Days)</h3>
              {salesTrendData.every(d => d.revenue === 0) ? (
                <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)' }}>
                  No sales data for the last 7 days
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={salesTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(40, 54, 24, 0.1)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: COLORS.textLight }} />
                    <YAxis tick={{ fontSize: 12, fill: COLORS.textLight }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke={COLORS.primary}
                      strokeWidth={3}
                      dot={{ fill: COLORS.primary, strokeWidth: 2, r: 5 }}
                      activeDot={{ r: 7, fill: COLORS.accent }}
                    />
                    <Line
                      type="monotone"
                      dataKey="sales"
                      stroke={COLORS.secondary}
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: COLORS.secondary, strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Product Categories Pie Chart */}
            <div style={chartCard}>
              <h3 style={chartTitle}>🧴 Product Categories</h3>
              {categoryData.length === 0 ? (
                <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)' }}>
                  No products yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                      style={{ fontSize: '0.75rem' }}
                    >
                      {categoryData.map((_, i) => (
                        <Cell key={`cell-${i}`} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>

            {/* Payment Methods Bar Chart */}
            <div style={chartCard}>
              <h3 style={chartTitle}>💳 Payment Methods</h3>
              {paymentData.length === 0 ? (
                <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)' }}>
                  No sales data
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={paymentData} barSize={40}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(40, 54, 24, 0.1)" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: COLORS.textLight }} />
                    <YAxis tick={{ fontSize: 12, fill: COLORS.textLight }} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {paymentData.map((_, i) => (
                        <Cell key={`pay-${i}`} fill={[COLORS.primary, COLORS.secondaryDark, COLORS.accent][i % 3]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Top Selling Products */}
            <div style={chartCard}>
              <h3 style={chartTitle}>🏆 Top Selling Products</h3>
              {topProductsData.length === 0 ? (
                <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-light)' }}>
                  No sales data
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={topProductsData} layout="vertical" barSize={20}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(40, 54, 24, 0.1)" />
                    <XAxis type="number" tick={{ fontSize: 12, fill: COLORS.textLight }} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: COLORS.textLight }} width={120} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="quantity" radius={[0, 8, 8, 0]}>
                      {topProductsData.map((_, i) => (
                        <Cell key={`top-${i}`} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={() => navigate('/inventory')} className="btn btn-primary">Manage Inventory</button>
            <button onClick={() => navigate('/sales')} className="btn btn-outline">Record new Sale</button>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
