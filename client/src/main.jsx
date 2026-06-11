import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TranslationProvider } from './context/TranslationContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Search from './pages/Search';
import ProfileDetails from './pages/ProfileDetails';
import Dashboard from './pages/Dashboard';
import Premium from './pages/Premium';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

// Guard for authenticated users
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={styles.loading}>लोड होत आहे (Loading)...</div>;
  return user ? children : <Navigate to="/login" />;
}

// Guard for admin only
function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={styles.loading}>लोड होत आहे (Loading)...</div>;
  return user && user.role === 'admin' ? children : <Navigate to="/" />;
}

function AppContent() {
  return (
    <div style={styles.appContainer}>
      <Navbar />
      <main style={styles.mainContent}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/search" element={
            <PrivateRoute>
              <Search />
            </PrivateRoute>
          } />
          
          <Route path="/profile/:id" element={
            <PrivateRoute>
              <ProfileDetails />
            </PrivateRoute>
          } />
          
          <Route path="/dashboard" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
          
          <Route path="/premium" element={<Premium />} />
          
          <Route path="/admin" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

const styles = {
  appContainer: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh'
  },
  mainContent: {
    flexGrow: 1
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '1.2rem',
    fontFamily: 'var(--font-marathi)',
    color: 'var(--primary)'
  }
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TranslationProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </TranslationProvider>
  </React.StrictMode>
);
