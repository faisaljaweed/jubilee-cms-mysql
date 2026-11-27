import './assets/css/App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './layouts/auth';
import AdminLayout from './layouts/admin';
import {
  ChakraProvider,
  // extendTheme
} from '@chakra-ui/react';
import initialTheme from './theme/theme'; //  { themeGreen }
import { useState } from 'react';
import { Center, Spinner } from '@chakra-ui/react';
import { AuthProvider, useAuth } from 'contexts/AuthContext';

function ProtectedAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Center minH="100vh"><Spinner size="xl" /></Center>;
  return user ? children : <Navigate to="/auth/sign-in/default" replace />;
}

function AppRoutes({ currentTheme, setCurrentTheme }) {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="auth/*" element={user ? <Navigate to="/admin" replace /> : <AuthLayout />} />
      <Route path="admin/*" element={<ProtectedAdmin><AdminLayout theme={currentTheme} setTheme={setCurrentTheme} /></ProtectedAdmin>} />
      <Route path="*" element={<Navigate to={user ? "/admin" : "/auth/sign-in/default"} replace />} />
    </Routes>
  );
}
// Chakra imports

export default function Main() {
  // eslint-disable-next-line
  const [currentTheme, setCurrentTheme] = useState(initialTheme);
  return (
    <ChakraProvider theme={currentTheme}>
      <AuthProvider>
        <AppRoutes currentTheme={currentTheme} setCurrentTheme={setCurrentTheme} />
      </AuthProvider>
    </ChakraProvider>
  );
}
