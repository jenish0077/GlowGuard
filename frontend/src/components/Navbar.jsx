import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { Box, User, LogOut, Search, ShoppingBag, Sun, Moon } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      backgroundColor: 'var(--surface)', 
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: 'var(--shadow-sm)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1.5rem', color: 'var(--primary)' }}>
        <Box size={28} />
        GlowGuard
      </Link>
      
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <button onClick={toggleTheme} className="btn btn-outline" style={{ padding: '0.4rem', border: 'none', color: 'var(--primary)' }} aria-label="Toggle Dark Mode">
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        {user ? (
          <>
            <Link to="/inventory" style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Search size={18} /> Inventory
            </Link>
            <Link to="/products" style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Box size={18} /> Catalog
            </Link>
            <Link to="/billing" style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <ShoppingBag size={18} /> POS
            </Link>
            <Link to="/sales" style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Search size={18} /> Sales
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                <User size={18} /> {user.name}
              </span>
              <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem' }}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
