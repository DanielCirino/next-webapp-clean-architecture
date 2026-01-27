import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { env } from '@/lib/env/env';
import { snakeToCamel, camelToSnake } from '@/lib/utils/case-converter';

/**
 * Tipo padrão de resposta da API
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

/**
 * Classe de erro customizada para erros da API
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Cria e configura a instância do Axios
 */
function createHttpClient(): AxiosInstance {
  const client = axios.create({
    baseURL: env.NEXT_PUBLIC_API_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Interceptor de requisição: converte camelCase para snake_case
  client.interceptors.request.use(
    (config) => {
      // Converte o body de camelCase para snake_case
      if (config.data && typeof config.data === 'object') {
        config.data = camelToSnake(config.data);
      }

      // Adiciona token de autenticação se disponível
      // Importação dinâmica para evitar dependência circular
      try {
        const { useAuthStore } = await import('@/lib/stores/auth-store');
        const token = useAuthStore.getState().token;
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        // Se o store não estiver disponível, continua sem token
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
  );

  // Interceptor de resposta: converte snake_case para camelCase e trata erros
  client.interceptors.response.use(
    (response: AxiosResponse<ApiResponse>) => {
      // Se a resposta segue o padrão { success, data }, extrai apenas o data
      if (response.data && typeof response.data === 'object' && 'success' in response.data) {
        if (response.data.success) {
          // Converte snake_case para camelCase
          const camelData = snakeToCamel(response.data.data);
          return {
            ...response,
            data: camelData,
          };
        } else {
          // API retornou success: false
          throw new ApiError(
            response.data.message || 'Request failed',
            response.status,
            response.data.errors,
          );
        }
      }

      // Se não segue o padrão, apenas converte o caso
      return {
        ...response,
        data: snakeToCamel(response.data),
      };
    },
    (error) => {
      // Tratamento de erros HTTP
      if (error.response) {
        const { status, data } = error.response;
        
        // Tenta extrair mensagem de erro
        const message = data?.message || data?.error || `HTTP Error ${status}`;
        const errors = data?.errors;

        throw new ApiError(message, status, errors);
      }

      // Erro de rede ou timeout
      if (error.request) {
        throw new ApiError('Network error. Please check your connection.', 0);
      }

      // Outro tipo de erro
      throw new ApiError(error.message || 'An unexpected error occurred', 0);
    },
  );

  return client;
}

/**
 * Instância única do cliente HTTP
 */
export const httpClient = createHttpClient();

/**
 * Funções auxiliares para facilitar o uso
 */
export const api = {
  get: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    httpClient.get<T>(url, config).then((res) => res.data),

  post: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    httpClient.post<T>(url, data, config).then((res) => res.data),

  put: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    httpClient.put<T>(url, data, config).then((res) => res.data),

  patch: <T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    httpClient.patch<T>(url, data, config).then((res) => res.data),

  delete: <T = unknown>(url: string, config?: AxiosRequestConfig) =>
    httpClient.delete<T>(url, config).then((res) => res.data),
};
