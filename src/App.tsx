import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryProvider } from './providers/QueryProvider';
import { AuthProvider } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import LoginPage from './pages/LoginPage';
// import RegisterPage from './pages/RegisterPage'; // Commented out for student registration
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import TestBypassPage from './pages/TestBypassPage'; // Testing bypass for development
import UnauthorizedPage from './pages/UnauthorizedPage';
import { Toaster } from 'react-hot-toast';
import './index.css';

function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <Router>
          <AuthProvider>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#EEEDEB',
                  color: '#81807F',
                  fontFamily: 'Inter, sans-serif',
                },
                success: {
                  iconTheme: {
                    primary: '#10B981',
                    secondary: '#EEEDEB',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#EF4444',
                    secondary: '#EEEDEB',
                  },
                },
              }}
            />
          </AuthProvider>
        </Router>
      </QueryProvider>
    </ErrorBoundary>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {/* <Route path="/register" element={<RegisterPage />} /> Commented out for student registration */}
      <Route path="/test-bypass" element={<TestBypassPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route path="/book" element={<StudentDashboard />} />

      <Route
        path="/student"
        element={
          <ProtectedRoute>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      <Route path="/" element={<Navigate to="/book" replace />} />
    </Routes>
  );
}

export default App;
