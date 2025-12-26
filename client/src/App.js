import React, { useContext } from 'react';
import { BrowserRouter as Router, Route, Routes, Link, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './Context/AuthContext';
import './App.css'; // We'll update this too

import Home from './Components/Home';
import CreateGroup from './Components/CreateGroup';
import GroupDetails from './Components/GroupDetails';
import AddExpense from './Components/AddExpense';
import Login from './Components/Login';
import Register from './Components/Register';

const Navbar = () => {
  const { isAuthenticated, logout } = useContext(AuthContext);
  
  return (
    <nav className="main-nav">
      <div className="nav-content">
        <Link className="nav-logo" to="/">
          <span className="logo-icon">💸</span> ExpenseSplit
        </Link>
        <div className="nav-links">
          {isAuthenticated ? (
            <>
              <Link className="nav-item" to="/">Home</Link>
              <Link className="nav-item" to="/create-group">Groups</Link>
              <button onClick={logout} className="btn-logout">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="nav-item" to="/login">Login</Link>
              <Link className="nav-item nav-signup" to="/register">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(AuthContext);
  
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="custom-spinner"></div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-shell"> {/* Added shell for full-screen bg */}
          <Navbar />
          <main className="container main-content">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
              <Route path="/create-group" element={<PrivateRoute><CreateGroup /></PrivateRoute>} />
              <Route path="/group/:id" element={<PrivateRoute><GroupDetails /></PrivateRoute>} />
              <Route path="/group/:id/add-expense" element={<PrivateRoute><AddExpense /></PrivateRoute>} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;