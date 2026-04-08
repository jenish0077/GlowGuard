import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AuthContext } from '../context/AuthContext';
import Input from '../components/Input';
import { KeyRound, Lock, User as UserIcon } from 'lucide-react';

const ForgotPassword = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  const [step, setStep] = useState(1); // 1: Email, 2: Code & New Password
  const { forgotPassword, resetPassword } = useContext(AuthContext);
  const navigate = useNavigate();

  const email = watch('email');
  const password = watch('password');

  const onEmailSubmit = async (data) => {
    setLoading(true);
    setApiError('');
    setSuccess('');
    try {
      const response = await forgotPassword(data.email);
      setSuccess(response.message || 'Reset code sent to your email.');
      setStep(2);
    } catch (err) {
      setApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const onResetSubmit = async (data) => {
    setLoading(true);
    setApiError('');
    try {
      await resetPassword(email, data.code, data.password);
      setSuccess('Password reset successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setApiError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: 'calc(100vh - 80px)' 
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '450px', padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          {step === 1 ? (
             <KeyRound size={40} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
          ) : (
             <Lock size={40} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
          )}
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)' }}>
            {step === 1 ? 'Forgot Password' : 'Reset Password'}
          </h1>
          <p style={{ color: 'var(--text-light)' }}>
            {step === 1 ? 'Enter your email to receive a reset code.' : 'Enter the code and your new password.'}
          </p>
        </div>

        {apiError && (
          <div style={{ 
            backgroundColor: 'rgba(188, 71, 73, 0.1)', 
            color: 'var(--accent)', 
            padding: '1rem', 
            borderRadius: 'var(--radius-sm)', 
            marginBottom: '1.5rem',
            textAlign: 'center',
            fontSize: '0.9rem'
          }}>
            {apiError}
          </div>
        )}

        {success && (
          <div style={{ 
            backgroundColor: 'rgba(32, 163, 158, 0.1)', 
            color: 'var(--primary)', 
            padding: '1rem', 
            borderRadius: 'var(--radius-sm)', 
            marginBottom: '1.5rem',
            textAlign: 'center',
            fontSize: '0.9rem'
          }}>
            {success}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSubmit(onEmailSubmit)}>
            <Input 
              id="email"
              label="Email Address"
              type="email"
              placeholder="admin@glowguard.com"
              {...register('email', { 
                required: 'Email is required',
                pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
              })}
              error={errors.email?.message}
            />

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit(onResetSubmit)}>
            <Input 
              id="code"
              label="6-Digit Reset Code"
              type="text"
              placeholder="123456"
              {...register('code', { 
                required: 'Reset code is required',
                pattern: { value: /^\d{6}$/, message: 'Must be a 6-digit number' }
              })}
              error={errors.code?.message}
            />

            <Input 
              id="password"
              label="New Password"
              type="password"
              placeholder="••••••••"
              {...register('password', { 
                required: 'Password is required',
                minLength: { value: 6, message: 'Minimum length is 6 characters' }
              })}
              error={errors.password?.message}
            />

            <Input 
              id="confirmPassword"
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              {...register('confirmPassword', { 
                required: 'Please confirm your password',
                validate: (value) => value === password || 'Passwords do not match'
              })}
              error={errors.confirmPassword?.message}
            />

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '1rem', padding: '0.75rem' }}
              disabled={loading}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-light)' }}>
          Back to <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
