import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store.ts';
import { LoadingState } from '../ui/LoadingState.tsx';

export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingState label="Authenticating your session..." />;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};
