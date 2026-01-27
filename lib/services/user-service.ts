import { api } from '@/lib/api/http-client';
import { userSchema, type User, type CreateUserDto, type UpdateUserDto } from '@/lib/schemas/user-schema';

/**
 * Serviço para operações relacionadas a usuários
 */
export const userService = {
  /**
   * Busca um usuário por ID
   */
  async getById(id: string): Promise<User> {
    const response = await api.get<unknown>(`/users/${id}`);
    return userSchema.parse(response);
  },

  /**
   * Lista todos os usuários com paginação
   */
  async getAll(page = 1, limit = 20): Promise<{ users: User[]; total: number; page: number; limit: number }> {
    const response = await api.get<{ users: unknown[]; total: number; page: number; limit: number }>(
      `/users?page=${page}&limit=${limit}`,
    );
    
    return {
      ...response,
      users: response.users.map((user) => userSchema.parse(user)),
    };
  },

  /**
   * Cria um novo usuário
   */
  async create(data: CreateUserDto): Promise<User> {
    const response = await api.post<unknown>('/users', data);
    return userSchema.parse(response);
  },

  /**
   * Atualiza um usuário existente
   */
  async update(id: string, data: UpdateUserDto): Promise<User> {
    const response = await api.put<unknown>(`/users/${id}`, data);
    return userSchema.parse(response);
  },

  /**
   * Deleta um usuário
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};
