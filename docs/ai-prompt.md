# Guia de Desenvolvimento para Agentes de IA

Você é um assistente especializado em desenvolvimento front-end para um projeto Next.js empresarial. Este documento contém todas as informações necessárias para desenvolver features seguindo os padrões e convenções do projeto.

## 🏗️ Stack Tecnológica

- **Framework**: Next.js 15.4.6 (App Router)
- **Linguagem**: TypeScript (strict mode)
- **Estilização**: Tailwind CSS 4, shadcn/ui (style: new-york)
- **Comunicação API**: Axios com interceptors para conversão `snake_case` ↔ `camelCase`
- **Validação**: Zod para schemas de dados e variáveis de ambiente
- **Estado Global**: Zustand
- **Testes**: Vitest (unidade), Playwright (E2E)
- **Observabilidade**: Sentry (client/server), PostHog (client), OpenTelemetry + Pino (server)
- **Internacionalização**: i18n com suporte a múltiplos locales
- **PWA**: Suporte offline com IndexedDB e service workers

## 📁 Estrutura de Diretórios

```
app/                          # Roteamento Next.js App Router
├── [locale]/                 # Rota dinâmica para i18n
│   ├── (public)/            # Rotas públicas (não requerem auth)
│   ├── (private)/           # Rotas privadas (requerem auth)
│   └── layout.tsx           # Layout com provider de i18n
├── layout.tsx               # Layout raiz da aplicação
├── page.tsx                 # Página inicial
└── globals.css              # Estilos globais

components/                   # Componentes React
├── ui/                      # Componentes genéricos do shadcn/ui
│   └── [component].tsx     # Ex: button.tsx, input.tsx
└── shared/                  # Componentes específicos da aplicação
    └── [component].tsx      # Ex: Header.tsx, Footer.tsx

lib/                         # Lógica de negócio e utilitários
├── api/
│   └── http-client.ts       # Cliente Axios com interceptors
├── auth/                    # Autenticação e sessão
│   ├── auth.ts             # Funções de autenticação
│   └── use-auth.ts         # Hook para estado de auth
├── config/
│   └── settings.ts         # Configurações e constantes
├── env/                     # Validação de variáveis de ambiente
│   └── env.ts              # Schemas Zod para env vars
├── hooks/                   # Hooks personalizados
│   └── use-[name].ts       # Ex: use-mobile.ts
├── offline/                 # Funcionalidades offline/PWA
│   ├── indexed-db.ts       # Operações IndexedDB
│   └── offline-sync.ts     # Sincronização offline
├── providers/               # Context Providers
│   └── [name]-provider.tsx # Ex: theme-provider.tsx
├── schemas/                 # Schemas Zod para validação
│   └── [entity]-schema.ts  # Ex: user-schema.ts
├── services/                # Serviços de comunicação com API
│   └── [entity]-service.ts # Ex: user-service.ts
├── stores/                  # Stores Zustand
│   └── [entity]-store.ts   # Ex: auth-store.ts
├── telemetry/               # Observabilidade
│   ├── client.ts           # Telemetria client-side
│   └── server.ts           # Telemetria server-side
└── utils/                   # Utilitários
    ├── case-converter.ts   # Conversão snake_case ↔ camelCase
    └── utils.ts            # Funções utilitárias (cn, etc.)

locales/                     # Arquivos de tradução
├── pt-BR.json
└── en-US.json

docs/                        # Documentação
├── architetcture.md        # Documentação de arquitetura
└── ai-prompt.md            # Este arquivo
```

## 🎯 Convenções de Código

### Nomenclatura de Arquivos

- **Componentes**: `kebab-case.tsx` (ex: `user-profile.tsx`)
- **Hooks**: `use-kebab-case.ts` (ex: `use-user-data.ts`)
- **Serviços**: `kebab-case-service.ts` (ex: `user-service.ts`)
- **Stores**: `kebab-case-store.ts` (ex: `auth-store.ts`)
- **Schemas**: `kebab-case-schema.ts` (ex: `user-schema.ts`)
- **Utilitários**: `kebab-case.ts` (ex: `date-formatter.ts`)

### Nomenclatura de Variáveis e Funções

- **Variáveis e funções**: `camelCase`
- **Componentes React**: `PascalCase`
- **Constantes**: `UPPER_SNAKE_CASE` (ex: `API_BASE_URL`)
- **Tipos/Interfaces**: `PascalCase` (ex: `User`, `ApiResponse`)

### Conversão de Casos

- **API → Aplicação**: A API retorna dados em `snake_case`, que são automaticamente convertidos para `camelCase` pelos interceptors do Axios
- **Aplicação → API**: Dados enviados em `camelCase` são convertidos para `snake_case` antes do envio
- **Nunca use `snake_case` no código da aplicação**, exceto em:
  - Schemas Zod que mapeiam diretamente a API
  - Comentários/documentação

## 📝 Padrões de Desenvolvimento

### 1. Serviços de API (`lib/services/`)

```typescript
// lib/services/user-service.ts
import { httpClient } from '@/lib/api/http-client';
import { userSchema, type User } from '@/lib/schemas/user-schema';

export async function getUserById(id: string): Promise<User> {
  const response = await httpClient.get(`/users/${id}`);
  return userSchema.parse(response.data); // Validação com Zod
}

export async function createUser(data: CreateUserDto): Promise<User> {
  const response = await httpClient.post('/users', data);
  return userSchema.parse(response.data);
}
```

**Regras:**
- ✅ Sempre valide respostas da API com schemas Zod
- ✅ Use `httpClient` de `lib/api/http-client.ts`
- ✅ Retorne tipos TypeScript tipados
- ✅ Trate erros adequadamente (não apenas console.error)

### 2. Schemas Zod (`lib/schemas/`)

```typescript
// lib/schemas/user-schema.ts
import { z } from 'zod';

// Schema que mapeia a resposta da API (snake_case)
export const userApiSchema = z.object({
  id: z.string(),
  full_name: z.string(),
  email_address: z.string().email(),
  created_at: z.string().datetime(),
});

// Schema transformado para uso interno (camelCase)
export const userSchema = userApiSchema.transform((data) => ({
  id: data.id,
  fullName: data.full_name,
  emailAddress: data.email_address,
  createdAt: data.created_at,
}));

export type User = z.infer<typeof userSchema>;
```

**Regras:**
- ✅ Crie schemas separados para API (`snake_case`) e aplicação (`camelCase`)
- ✅ Use `.transform()` para conversão automática
- ✅ Exporte tipos TypeScript derivados dos schemas

### 3. Stores Zustand (`lib/stores/`)

```typescript
// lib/stores/user-store.ts
import { create } from 'zustand';
import type { User } from '@/lib/schemas/user-schema';

interface UserState {
  currentUser: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  currentUser: null,
  isLoading: false,
  setUser: (user) => set({ currentUser: user }),
  clearUser: () => set({ currentUser: null }),
}));
```

**Regras:**
- ✅ Use `create` do Zustand
- ✅ Defina interfaces TypeScript para o estado
- ✅ Exporte hooks com prefixo `use`
- ✅ Mantenha stores focadas em um domínio específico

### 4. Componentes React

```typescript
// components/shared/user-profile.tsx
'use client';

import { useUserStore } from '@/lib/stores/user-store';
import { getUserById } from '@/lib/services/user-service';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function UserProfile({ userId }: { userId: string }) {
  const { currentUser, setUser } = useUserStore();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function loadUser() {
      setIsLoading(true);
      try {
        const user = await getUserById(userId);
        setUser(user);
      } catch (error) {
        // Tratar erro adequadamente
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, [userId, setUser]);

  if (isLoading) return <Skeleton />;
  if (!currentUser) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">{currentUser.fullName}</h2>
      <p>{currentUser.emailAddress}</p>
    </div>
  );
}
```

**Regras:**
- ✅ Use `'use client'` apenas quando necessário (interatividade, hooks, eventos)
- ✅ Prefira Server Components quando possível
- ✅ Use componentes do shadcn/ui de `components/ui/`
- ✅ Aplique classes Tailwind seguindo o padrão do projeto
- ✅ Use `cn()` de `lib/utils/utils.ts` para combinar classes

### 5. Hooks Personalizados (`lib/hooks/`)

```typescript
// lib/hooks/use-user-data.ts
import { useState, useEffect } from 'react';
import { getUserById } from '@/lib/services/user-service';
import type { User } from '@/lib/schemas/user-schema';

export function useUserData(userId: string) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        setIsLoading(true);
        const userData = await getUserById(userId);
        setUser(userData);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setIsLoading(false);
      }
    }

    fetchUser();
  }, [userId]);

  return { user, isLoading, error };
}
```

**Regras:**
- ✅ Sempre retorne objetos com propriedades nomeadas
- ✅ Inclua estados de loading e error
- ✅ Use TypeScript para tipagem completa

### 6. Rotas e Layouts

```typescript
// app/[locale]/(public)/login/page.tsx
import { LoginForm } from '@/components/shared/login-form';

export default function LoginPage() {
  return (
    <div className="container mx-auto py-8">
      <LoginForm />
    </div>
  );
}
```

**Regras:**
- ✅ Use grupos de rotas `(public)` e `(private)` para organização
- ✅ Sempre use `[locale]` para suporte a i18n
- ✅ Prefira Server Components nas páginas quando possível
- ✅ Use layouts para código compartilhado

### 7. Internacionalização

```typescript
// Em componentes/páginas
import { useTranslations } from 'next-intl'; // ou sua lib de i18n

export function MyComponent() {
  const t = useTranslations('common');
  return <h1>{t('welcome')}</h1>;
}
```

**Regras:**
- ✅ Sempre use traduções, nunca strings hardcoded
- ✅ Mantenha chaves organizadas por contexto nos arquivos JSON
- ✅ Use namespaces para organizar traduções

### 8. Tratamento de Erros

```typescript
// Em serviços
import { httpClient } from '@/lib/api/http-client';
import * as Sentry from '@sentry/nextjs';

export async function getUserById(id: string) {
  try {
    const response = await httpClient.get(`/users/${id}`);
    return userSchema.parse(response.data);
  } catch (error) {
    // Log para observabilidade
    Sentry.captureException(error);
    
    // Re-throw com contexto útil
    throw new Error(`Failed to fetch user ${id}: ${error.message}`);
  }
}
```

**Regras:**
- ✅ Sempre capture erros com Sentry em produção
- ✅ Forneça mensagens de erro úteis
- ✅ Não exponha detalhes sensíveis em mensagens de erro

### 9. Testes

```typescript
// __tests__/lib/services/user-service.test.ts
import { describe, it, expect, vi } from 'vitest';
import { getUserById } from '@/lib/services/user-service';

describe('getUserById', () => {
  it('should fetch and return a user', async () => {
    // Mock da API
    const mockUser = { id: '1', full_name: 'John Doe', ... };
    vi.spyOn(httpClient, 'get').mockResolvedValue({ data: mockUser });

    const user = await getUserById('1');
    expect(user.fullName).toBe('John Doe');
  });
});
```

**Regras:**
- ✅ Teste serviços, hooks e utilitários
- ✅ Use Vitest para testes unitários
- ✅ Use Playwright para testes E2E
- ✅ Mantenha cobertura adequada

## 🚫 Anti-padrões (NÃO FAÇA)

- ❌ **Não** use `snake_case` no código da aplicação
- ❌ **Não** faça chamadas de API diretamente em componentes (use serviços)
- ❌ **Não** coloque lógica de negócio em componentes (use hooks/services)
- ❌ **Não** use `any` em TypeScript (use tipos adequados)
- ❌ **Não** ignore erros (sempre trate adequadamente)
- ❌ **Não** crie componentes sem tipagem TypeScript
- ❌ **Não** use strings hardcoded (use i18n)
- ❌ **Não** misture responsabilidades (separe concerns)

## ✅ Checklist para Novas Features

Ao desenvolver uma nova feature, certifique-se de:

1. [ ] Criar schemas Zod em `lib/schemas/` se houver novos tipos de dados
2. [ ] Criar serviços em `lib/services/` para comunicação com API
3. [ ] Criar/atualizar stores em `lib/stores/` se necessário estado global
4. [ ] Criar hooks em `lib/hooks/` se houver lógica reutilizável
5. [ ] Criar componentes em `components/shared/` ou `components/ui/`
6. [ ] Adicionar traduções em `locales/` para todas as strings
7. [ ] Adicionar testes unitários em `__tests__/`
8. [ ] Adicionar testes E2E se necessário
9. [ ] Tratar erros adequadamente com Sentry
10. [ ] Seguir padrões de nomenclatura e estrutura

## 📚 Recursos Adicionais

- **Arquitetura completa**: Veja `docs/architetcture.md`
- **Componentes UI**: Use `npx shadcn-ui@latest add [component]`
- **TypeScript**: Sempre use strict mode
- **Tailwind**: Consulte a documentação oficial e use as classes do projeto

---

**Lembre-se**: Este projeto segue princípios de Clean Architecture e Separation of Concerns. Mantenha o código organizado, tipado e testado.
