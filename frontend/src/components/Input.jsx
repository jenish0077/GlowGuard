import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = React.forwardRef(({ id, label, type = 'text', error, ...props }, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="form-group" style={{ position: 'relative' }}>
      {label && <label htmlFor={id} className="form-label">{label}</label>}
      <div style={{ position: 'relative' }}>
        <input
          ref={ref}
          id={id}
          type={isPassword ? (showPassword ? 'text' : 'password') : type}
          className="form-input"
          style={{ 
            borderColor: error ? 'var(--accent)' : '',
            paddingRight: isPassword ? '2.5rem' : '1rem'
          }}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={togglePassword}
            style={{
              position: 'absolute',
              right: '0.75rem',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              color: 'var(--text-light)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '0'
            }}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <span style={{ color: 'var(--accent)', fontSize: '0.85rem', marginTop: '0.25rem', display: 'block' }}>{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
