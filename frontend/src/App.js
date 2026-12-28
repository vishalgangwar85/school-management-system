import React from 'react';
import './styles.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import LoginPage     from './pages/LoginPage';
import AdminLayout   from './pages/admin/AdminLayout';
import TeacherLayout from './pages/teacher/TeacherLayout';
import StudentLayout from './pages/student/StudentLayout';

const FullPageSpinner = () => (
  <div style={{ minHeight:'100vh', background:'#050810', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'1rem' }}>
    <div className="spinner spinner-lg" />
    <p style={{ color:'#475569', fontSize:'0.8rem', fontFamily:"'JetBrains Mono', monospace" }}>Loading...</p>
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (!user)   return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullPageSpinner />;
  if (user)    return <Navigate to={`/${user.role}`} replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/admin/*"  element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>} />
      <Route path="/teacher/*"element={<ProtectedRoute roles={['teacher']}><TeacherLayout /></ProtectedRoute>} />
      <Route path="/student/*"element={<ProtectedRoute roles={['student']}><StudentLayout /></ProtectedRoute>} />
      <Route path="*"         element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0d1529', color: '#e2e8f0',
              border: '1px solid rgba(0,229,255,0.15)',
              borderRadius: '0.5rem', fontSize: '0.875rem',
              fontFamily: "'DM Sans', sans-serif",
              boxShadow: '0 4px 24px rgba(0,0,0,0.45)',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#0d1529' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#0d1529' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
