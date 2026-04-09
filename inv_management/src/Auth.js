import { useState, useEffect } from 'react';
import './App.css';

const Auth = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load users from localStorage
    const savedUsers = localStorage.getItem('inventoryUsers');
    if (!savedUsers) {
      // Default admin user
      localStorage.setItem('inventoryUsers', JSON.stringify([{ username: 'admin', password: 'admin', email: 'admin@example.com' }]));
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const users = JSON.parse(localStorage.getItem('inventoryUsers') || '[]');

      if (isLogin) {
        // Login logic
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
          onLogin(username);
        } else {
          setError('Invalid username or password');
        }
      } else {
        // Signup logic
        if (password !== confirmPassword) {
          setError('Passwords do not match');
          return;
        }
        if (users.find(u => u.username === username)) {
          setError('Username already exists');
          return;
        }
        if (users.find(u => u.email === email)) {
          setError('Email already registered');
          return;
        }
        const newUser = { username, email, password };
        users.push(newUser);
        localStorage.setItem('inventoryUsers', JSON.stringify(users));
        setError('Signup successful! Now login.');
        setIsLogin(true); // Switch to login
        setUsername('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h1>{isLogin ? 'Login' : 'Sign Up'}</h1>
      <div className={`tabs ${isLogin ? 'login-active' : 'signup-active'}`}>
        <button 
          className={isLogin ? 'active' : ''} 
          onClick={() => {
            setIsLogin(true);
            setError('');
          }}
        >
          Login
        </button>
        <button 
          className={!isLogin ? 'active' : ''} 
          onClick={() => {
            setIsLogin(false);
            setError('');
          }}
        >
          Sign Up
        </button>
      </div>
      <form onSubmit={handleSubmit} className="auth-form">
        <div>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={loading}
          />
        </div>
        {!isLogin && (
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
        )}
        <div>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
          />
        </div>
        {!isLogin && (
          <div>
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
        )}
        <button type="submit" disabled={loading}>
          {loading ? 'Processing...' : (isLogin ? 'Login' : 'Sign Up')}
        </button>
        {error && <p className="error">{error}</p>}
      </form>
      <p className="hint">
        Default: admin / admin (login tab)
      </p>
    </div>
  );
};

export default Auth;

