'use client'
import { useState } from 'react';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CircularProgress from '@mui/material/CircularProgress';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import air from './index.module.css';

const isValidEmail = (email) => { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); };

export const InputField = ({ label, type, value, setValue, onKeyDown }) => {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const handleFocus = () => setFocused(true)
  const handleBlur = (e) => {
    if (e.target.value === '') setFocused(false)
  };
  const inputType = type === 'password' ? showPassword ? 'text' : 'password' : type;
  return (
    <div
      style={{
        position: 'relative',
        border: focused ? '2px solid #626262' : '2px solid var(--background)',
        backgroundColor: focused ? 'white' : '#f5f5f5',
        borderRadius: '3px',
        marginBottom: '16px',
      }}
    >
      <input
        type={inputType}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={onKeyDown}
        style={{
          width: '100%',
          padding: '16px',
          paddingTop: focused || value !== '' ? 22 : 16,
          paddingBottom: focused || value !== '' ? 10 : 16,
          border: 'none',
          outline: 'none',
          fontSize: '16px',
          color: '#333',
          borderRadius: 5,
          background: 'var(--background)',
        }}
      />
      <label
        htmlFor={label}
        style={{
          position: 'absolute',
          top: '16px',
          left: '12px',
          transform: `translateY(${focused || value !== '' ? '-14px' : '0'
            }) scale(${focused || value !== '' ? '0.75' : '1'})`,
          transition: 'all 0.3s ease',
          color: focused || value !== '' ? '#626262' : '#999',
          pointerEvents: 'none',
        }}
      >
        {label}
      </label>
      {type === 'password' && (
        <div
          onClick={() => setShowPassword(!showPassword)}
          style={{
            position: 'absolute',
            top: '50%',
            right: '12px',
            transform: 'translateY(-50%)',
            cursor: 'pointer',
            color: '#626262',
          }}
          className='flex_center'
        >
          {showPassword ? <VisibilityOffIcon sx={{ fontSize: 20 }} /> : <VisibilityIcon sx={{ fontSize: 20 }} />}
        </div>
      )}
    </div>
  );
};

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setloading] = useState(false)
  const emailIsValid = isValidEmail(username);
  const passwordIsNotEmpty = password.trim() !== '';
  const isFormValid = emailIsValid && passwordIsNotEmpty;
  const handleSubmit = async () => {
    setloading(true)
    try {
      const data = { email: username, password, rememberMe };
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (result.air == 2) {
        window.location.reload()
      } else {
        alert(result.mes)
      }
    } catch (err) {
      console.error('Lỗi:', err);
    }
    setloading(false)
  };
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && isFormValid) {
      handleSubmit();
    }
  };
  return (
    <>
      {loading ? null : <p className='text_2'>Đăng nhập</p>}
      <div
        style={{
          backgroundColor: 'white',
          padding: '32px 32px 0 32px',
          borderRadius: '8px',
          width: '100%',
        }}
      >
        {loading ?
          <div style={{ width: '100%', aspectRatio: 1, height: 'auto' }} className='flex_center'>
            <CircularProgress color="inherit" />
          </div> :
          <>
            <InputField label="Email" type="text" value={username} setValue={setUsername} onKeyDown={handleKeyDown} />
            <InputField label="Mật khẩu" type="password" value={password} setValue={setPassword} onKeyDown={handleKeyDown} />

            <div className="flex_center" style={{ justifyContent: 'start', gap: 8 }}>
              <label
                style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
              >
                <input
                  type="checkbox"
                  className={air['custom-checkbox']}
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <p className="text_5_400">Ghi nhớ tôi</p>
              </label>
            </div>

            <div className="flex_center" style={{ margin: '40px 0' }}>
              <div
                tabIndex={0}
                style={{
                  height: 60,
                  width: 60,
                  borderRadius: 16,
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onClick={isFormValid ? handleSubmit : undefined}
                className={isFormValid ? air.submit : air.unsubmit}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && isFormValid) {
                    handleSubmit();
                  }
                }}
              >
                <ArrowForwardRoundedIcon sx={{ fontSize: 26 }} />
              </div>
            </div>
          </>}
      </div>
    </>
  );
};

export default LoginPage;
