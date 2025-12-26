import React, { useState, useContext } from 'react';
import { AuthContext } from '../Context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      alert('Invalid email or password');
    }
  };

  return (
    <div className="login-page-wrapper">
      {/* Internal CSS for style consistency */}
      <style>{`
        .login-page-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 80vh;
          background-color: #f0fdf4; /* Light Green Bg */
          font-family: 'Inter', system-ui, sans-serif;
        }
        .login-card {
          background: white;
          width: 100%;
          max-width: 400px;
          padding: 40px;
          border-radius: 24px;
          box-shadow: 0 10px 25px rgba(16, 185, 129, 0.1);
          border: 1px solid #d1fae5;
        }
        .login-title {
          font-weight: 800;
          color: #064e3b; /* Deep Green */
          margin-bottom: 8px;
          text-align: center;
        }
        .login-subtitle {
          color: #6b7280;
          text-align: center;
          margin-bottom: 30px;
          font-size: 0.9rem;
        }
        .form-label {
          font-weight: 600;
          color: #374151;
          margin-bottom: 8px;
          display: block;
        }
        .custom-input {
          width: 100%;
          padding: 12px 16px;
          border-radius: 12px;
          border: 2px solid #e5e7eb;
          margin-bottom: 20px;
          transition: all 0.2s;
        }
        .custom-input:focus {
          outline: none;
          border-color: #156b22ff; /* Orange focus */
          box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
        }
        .btn-login {
          width: 100%;
          background: #205746ff; /* Orange Button */
          color: white;
          border: none;
          padding: 14px;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          margin-top: 10px;
        }
        .btn-login:hover {
          background: #073f2eff;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.2);
        }
        .footer-text {
          text-align: center;
          margin-top: 20px;
          color: #6b7280;
          font-size: 0.9rem;
        }
        .signup-link {
          color: #10b981; /* Green Link */
          text-decoration: none;
          font-weight: 600;
        }
        .signup-link:hover {
          text-decoration: underline;
        }
      `}</style>

      <div className="login-card">
        <h2 className="login-title">Welcome Back</h2>
        <p className="login-subtitle">Log in to manage your group expenses</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              className="custom-input" 
              type="email" 
              placeholder="name@company.com"
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              className="custom-input" 
              type="password" 
              placeholder="••••••••"
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>
          
          <button type="submit" className="btn-login">Login</button>
        </form>
        
        <p className="footer-text">
          Don't have an account? <Link to="/register" className="signup-link">Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;