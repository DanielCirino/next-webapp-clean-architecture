import { useAuthStore } from '@/lib/stores/auth-store';
import { login as loginService, logout as logoutService, type LoginCredentials } from './auth';

/**
 * Hook para gerenciar autenticação
 * Fornece acesso ao estado de autenticação e funções de login/logout
 */
export function useAuth() {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    setLoading,
    setError,
    clearError,
  } = useAuthStore();

  const login = async (credentials: LoginCredentials) => {
    try {
      setLoading(true);
      clearError();
      await loginService(credentials);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao fazer login';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    logoutService();
    clearError();
  };

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    clearError,
  };
}
