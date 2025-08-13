# Arquitetura do Projeto

## Visão Geral

Este projeto foi construído usando o **Next.js 14** com o **App Router**. A arquitetura é baseada no princípio de **Separação de Responsabilidades**, onde cada módulo tem uma função clara e distinta. A aplicação é totalmente tipada com **TypeScript** e estilizada com **Tailwind CSS** e **shadcn/ui**.

## Estrutura de Diretórios

- **`app/`**: Contém o roteamento da aplicação.
  - **`[locale]/`**: Rota dinâmica para internacionalização (`i18n`).
  - **`(public)/`**: Rotas que não exigem autenticação.
  - **`(private)/`**: Rotas que exigem autenticação.
- **`components/`**: Componentes React.
  - **`ui/`**: Componentes genéricos (`Button`, `Input`) do shadcn/ui.
  - **`shared/`**: Componentes específicos da aplicação (`Header`, `Footer`).
- **`lib/`**: O núcleo da lógica de negócio e utilitários.
  - **`api/`**: Instância do cliente HTTP (Axios) e interceptors.
  - **`auth/`**: Lógica de autenticação e gerenciamento de sessão.
  - **`config/`**: Configurações internas e constantes da aplicação.
  - **`env/`**: Tipagem e validação das variáveis de ambiente.
  - **`services/`**: Funções para comunicação com APIs externas.
  - **`stores/`**: Gerenciamento de estado global com Zustand.
- **`public/`**: Arquivos estáticos e metadados do PWA.
- **`docs/`**: Documentação da arquitetura e convenções.

## Convenções de Código

- **Tipagem e Validação**: O **Zod** é usado para validar dados em pontos críticos, como requisições de API e variáveis de ambiente.
- **Estilo de Nomenclatura**: Os dados vindos da API (`snake_case`) são convertidos para `camelCase` automaticamente nos interceptors do Axios. A aplicação inteira deve usar `camelCase` internamente.
- **Observabilidade**: Usamos **PostHog** e **Sentry** para monitoramento no lado do cliente, e **OpenTelemetry** e **Pino** para o lado do servidor, centralizados em `lib/telemetry/`.

## Fluxo de Autenticação

1.  Um usuário envia credenciais através do formulário de login em `app/[locale]/(public)/login/page.tsx`.
2.  O formulário chama uma função de login em `lib/auth/auth.ts`.
3.  `lib/auth/auth.ts` usa o Axios (`lib/api/axios.ts`) para fazer a requisição de login.
4.  O token de autenticação é armazenado em um cookie seguro no lado do servidor.
5.  O estado global do usuário é atualizado no Zustand (`lib/stores/auth-store.ts`).
6.  O usuário é redirecionado para o dashboard em `app/[locale]/(private)/dashboard/page.tsx`.

## Fluxo de Requisição de Dados

1.  Um componente em `app/` chama uma função de `lib/services/user-service.ts`.
2.  A função de serviço utiliza a instância do Axios para fazer uma requisição HTTP.
3.  O interceptor de resposta do Axios trata o padrão de retorno da API (`{"success": true, "data": ...}`).
4.  O Zod (`lib/schemas/user-schema.ts`) valida os dados retornados, garantindo a tipagem.
5.  O componente recebe os dados já tipados e em `camelCase`.
