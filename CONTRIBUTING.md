# Guia de Contribuição

Bem-vindo(a) ao guia de contribuição do nosso projeto! Agradecemos o seu interesse em nos ajudar a melhorar. Para garantir que o processo de colaboração seja tranquilo para todos, por favor, siga estas orientações.

---

## Como Contribuir

1.  **Encontre uma Tarefa**: Verifique a seção de [Issues]([LINK_PARA_SEÇÃO_DE_ISSUES]) para encontrar tarefas abertas ou sugerir novas funcionalidades. Se você for trabalhar em uma tarefa existente, comente nela para que outras pessoas saibam que ela está sendo desenvolvida.

2.  **Crie uma Branch**: Crie uma nova branch a partir da branch `main` com um nome descritivo.
    - **Exemplo**: `git checkout -b feature/minha-nova-funcionalidade`
    - **Exemplo**: `git checkout -b fix/correcao-do-bug-x`

3.  **Faça suas Alterações**:
    - **Siga o Padrão de Código**: Mantenha o código limpo e siga as convenções de estilo. Use os scripts de lint e formatação para garantir a consistência.
    - **Rode os Testes**: Certifique-se de que todos os testes existentes continuam passando e adicione novos testes para o código que você está criando.

4.  **Faça o Commit**: Escreva mensagens de commit claras e concisas.
    - **Exemplo**: `feat: adiciona botão de login`
    - **Exemplo**: `fix: corrige problema de redirecionamento`

5.  **Crie um Pull Request (PR)**: Abra um Pull Request com a sua nova branch para a branch `main`. No PR, por favor:
    - Forneça um título claro e uma descrição detalhada das suas alterações.
    - Faça referência à Issue que você está resolvendo (ex: `resolve #123`).
    - Se for uma alteração visual, inclua capturas de tela.

---

## Padrões de Código

Nosso projeto segue uma arquitetura bem definida. Para garantir a consistência, por favor, familiarize-se com a estrutura em nosso guia de **[Arquitetura](docs/architecture.md)**.

- **Formatação**: Use o comando `npm run format` para formatar seu código automaticamente antes de fazer um commit.
- **Qualidade do Código**: Rode o comando `npm run lint` para verificar erros de sintaxe e estilo.

---

## Testes

Testes são essenciais para a qualidade do nosso projeto.

- **Testes de Unidade e Componentes**: Use o comando `npm run test` para rodar os testes com o Vitest.
- **Testes de Ponta a Ponta (E2E)**: Use o comando `npm run test:e2e` para rodar os testes com o Playwright.

Obrigado por sua colaboração!
