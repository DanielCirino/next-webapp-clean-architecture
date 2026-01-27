import { api } from '@/lib/api/http-client';
import { useAuthStore } from '@/lib/stores/auth-store';
import type { User } from '@/lib/schemas/user-schema';
import { z } from 'zod';

/**
 * Schema para credenciais de login
 */
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

export type LoginCredentials = z.infer<typeof loginSchema>;

/**
 * Schema para resposta de login da API
 */
const loginResponseSchema = z.object({
  user: z.unknown(), // Será validado com userSchema depois
  token: z.string(),
});

/**
 * Realiza o login do usuário
 */
export async function login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
  // Valida as credenciais
  const validatedCredentials = loginSchema.parse(credentials);

  // Faz a requisição de login
  const response = await api.post<unknown>('/auth/login', validatedCredentials);
  
  // Valida a resposta
  const loginData = loginResponseSchema.parse(response);
  
  // Valida o usuário usando o schema
  const { userSchema } = await import('@/lib/schemas/user-schema');
  const user = userSchema.parse(loginData.user);

  // Atualiza o store
  const { login: setLogin } = useAuthStore.getState();
  setLogin(user, loginData.token);

  return { user, token: loginData.token };
}

/**
 * Realiza o logout do usuário
 */
export function logout(): void {
  const { logout: setLogout } = useAuthStore.getState();
  setLogout();
  
  // Opcional: fazer chamada à API para invalidar o token no servidor
  // await api.post('/auth/logout');
}

/**
 * Verifica se o usuário está autenticado
 */
export function isAuthenticated(): boolean {
  return useAuthStore.getState().isAuthenticated;
}

/**
 * Obtém o token de autenticação atual
 */
export function getAuthToken(): string | null {
  return useAuthStore.getState().token;
}

/**
 * Obtém o usuário atual
 */
export function getCurrentUser(): User | null {
  return useAuthStore.getState().user;
}

/**
 * Atualiza os dados do usuário atual
 */
export function updateCurrentUser(user: User): void {
  const { setUser } = useAuthStore.getState();
  setUser(user);
}
