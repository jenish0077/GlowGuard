import React, { useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const GoogleSuccess = () => {
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const handleSuccess = async () => {
      try {
        const userParam = searchParams.get('user');
        if (userParam) {
          const userData = JSON.parse(decodeURIComponent(userParam));
          setUser(userData);
          localStorage.setItem('userInfo', JSON.stringify(userData));
          navigate('/');
        } else {
          console.error('No user data in redirect');
          navigate('/login');
        }
      } catch (err) {
        console.error('Google Auth Success Error:', err);
        navigate('/login');
      }
    };
    handleSuccess();
  }, [searchParams, setUser, navigate]);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh',
      textAlign: 'center'
    }}>
      <div className="spinner"></div>
      <h2 style={{ marginTop: '1.5rem', color: 'var(--primary)' }}>Authenticating with Google...</h2>
      <p style={{ color: 'var(--text-light)' }}>Please wait a moment.</p>
    </div>
  );
};

export default GoogleSuccess;
