import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';
import Dashboard from './pages/Dashboard';
import UserDashboard from './pages/UserDashboard';
import Products from './pages/Products';
import AddProduct from './pages/AddProduct';
import StockIn from './pages/StockIn';
import StockOut from './pages/StockOut';
import './App.css';
import './assets/styles/global.css';

const queryClient = new QueryClient();

const AdminOnly = ({ children }) => {
  const { userRole } = useInventory();
  return userRole === 'admin' ? children : <Navigate to="/dashboard" />;
};

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn } = useInventory();
  return isLoggedIn ? children : <Navigate to="/login" />;
};

const LoginPage = () => {
  const { login } = useInventory();
  const navigate = useNavigate();

  const handleLogin = (user) => {
    login(user);
    navigate('/dashboard');
  };

  return <Auth onLogin={handleLogin} />;
};

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { userRole } = useInventory();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="layout">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      <div className="main-content">
        <Navbar />
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

function AppContent() {
  return (
    <div className="App">
      <Router>
        <QueryClientProvider client={queryClient}>
          <InventoryProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    {useInventory().userRole === 'admin' ? <Dashboard /> : <UserDashboard />}
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/products" element={
                <ProtectedRoute>
                  <Layout>
                    <Products />
                  </Layout>
                </ProtectedRoute>
              } />
              <Route path="/add-product" element={
                <ProtectedRoute>
                  <AdminOnly>
                    <Layout>
                      <AddProduct />
                    </Layout>
                  </AdminOnly>
                </ProtectedRoute>
              } />
              <Route path="/stock-in" element={
                <ProtectedRoute>
                  <AdminOnly>
                    <Layout>
                      <StockIn />
                    </Layout>
                  </AdminOnly>
                </ProtectedRoute>
              } />
              <Route path="/stock-out" element={
                <ProtectedRoute>
                  <AdminOnly>
                    <Layout>
                      <StockOut />
                    </Layout>
                  </AdminOnly>
                </ProtectedRoute>
              } />
            </Routes>
          </InventoryProvider>
        </QueryClientProvider>
      </Router>
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;

