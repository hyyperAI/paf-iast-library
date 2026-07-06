import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { ApiError } from '../types/common';

export const useAuthErrorHandler = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleAuthError = (error: ApiError) => {
    if (error?.name === 'AuthError') {
      logout();
      navigate('/login', { replace: true });
      return true;
    }
    return false;
  };

  return { handleAuthError };
};
