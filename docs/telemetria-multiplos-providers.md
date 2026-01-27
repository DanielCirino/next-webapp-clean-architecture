# Telemetria com Múltiplos Providers

O sistema de telemetria suporta o uso de **múltiplos providers simultaneamente**, permitindo enviar dados para diferentes sistemas de observabilidade ao mesmo tempo.

## 🎯 Casos de Uso

### 1. Desenvolvimento + Produção
Enviar logs para console durante desenvolvimento E para Sentry em produção:

```typescript
import { initTelemetryClient } from '@/lib/telemetry/client';

// Em desenvolvimento: Console + Sentry
// Em produção: Apenas Sentry
initTelemetryClient(undefined, true); // useMultipleProviders = true
```

### 2. Múltiplos Sistemas de Observabilidade
Enviar para Sentry E para um sistema interno:

```typescript
import { CompositeTelemetryProvider } from '@/lib/telemetry/providers/composite-provider';
import { SentryTelemetryProvider } from '@/lib/telemetry/providers/sentry-provider';
import { ConsoleTelemetryProvider } from '@/lib/telemetry/providers/console-provider';
import { initTelemetryClient } from '@/lib/telemetry/client';

// Cria provider composto com múltiplos providers
const compositeProvider = new CompositeTelemetryProvider(
  new SentryTelemetryProvider(),
  new ConsoleTelemetryProvider(),
  // Adicione seu provider customizado aqui
);

initTelemetryClient(compositeProvider);
```

### 3. Provider Dinâmico
Adicionar/remover providers em runtime:

```typescript
import { CompositeTelemetryProvider } from '@/lib/telemetry/providers/composite-provider';
import { SentryTelemetryProvider } from '@/lib/telemetry/providers/sentry-provider';
import { initTelemetryClient, setTelemetryProvider } from '@/lib/telemetry/client';

// Inicializa com Sentry
const compositeProvider = new CompositeTelemetryProvider(
  new SentryTelemetryProvider(),
);

initTelemetryClient(compositeProvider);

// Mais tarde, adiciona outro provider
const customProvider = new MyCustomProvider();
compositeProvider.addProvider(customProvider);

// Atualiza o provider atual
setTelemetryProvider(compositeProvider);
```

## 📝 Exemplos Práticos

### Exemplo 1: Console + Sentry (Client-side)

```typescript
'use client';

import { initTelemetryClient } from '@/lib/telemetry/client';
import { useEffect } from 'react';

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Inicializa com múltiplos providers
    // Em dev: Console + Sentry
    // Em prod: Apenas Sentry (se configurado)
    initTelemetryClient(undefined, process.env.NODE_ENV === 'development');
  }, []);

  return <>{children}</>;
}
```

### Exemplo 2: Sentry + OpenTelemetry (Server-side)

```typescript
import { initTelemetryServer } from '@/lib/telemetry/server';

// Inicializa com múltiplos providers
// Envia para Sentry E OpenTelemetry simultaneamente
initTelemetryServer(undefined, true);
```

### Exemplo 3: Provider Customizado + Sentry

```typescript
import { CompositeTelemetryProvider } from '@/lib/telemetry/providers/composite-provider';
import { SentryTelemetryProvider } from '@/lib/telemetry/providers/sentry-provider';
import { initTelemetryClient } from '@/lib/telemetry/client';
import type { TelemetryClientProvider, TelemetryContext, SeverityLevel } from '@/lib/telemetry/types';

// Seu provider customizado
class MyCustomProvider implements TelemetryClientProvider {
  init() {
    // Inicializar seu sistema
  }

  captureException(error: Error, context?: TelemetryContext) {
    // Enviar para seu sistema interno
    fetch('/api/internal-logs', {
      method: 'POST',
      body: JSON.stringify({ error: error.message, context }),
    });
  }

  captureMessage(message: string, level: SeverityLevel, context?: TelemetryContext) {
    // Implementar outros métodos...
  }

  // ... outros métodos
}

// Usar múltiplos providers
const composite = new CompositeTelemetryProvider(
  new SentryTelemetryProvider(),
  new MyCustomProvider(),
);

initTelemetryClient(composite);
```

## 🔧 API do CompositeTelemetryProvider

### Métodos Principais

```typescript
// Criar provider composto
const composite = new CompositeTelemetryProvider(provider1, provider2, ...);

// Adicionar provider dinamicamente
composite.addProvider(newProvider);

// Remover provider
composite.removeProvider(providerToRemove);

// Listar providers ativos
const providers = composite.getProviders();
```

### Comportamento

- **Tolerante a falhas**: Se um provider falhar, os outros continuam funcionando
- **Delegação paralela**: Todos os providers recebem os eventos simultaneamente
- **Isolamento**: Erros em um provider não afetam os outros

## ⚙️ Configuração Automática

Por padrão, o sistema detecta e usa múltiplos providers automaticamente em desenvolvimento:

```typescript
// Client-side
initTelemetryClient(undefined, true); // useMultipleProviders = true

// Server-side  
initTelemetryServer(undefined, true); // useMultipleProviders = true
```

**Comportamento:**
- **Desenvolvimento**: Console + Sentry (se disponível)
- **Produção**: Apenas Sentry (se disponível), senão Console

## 🎨 Padrão de Design

O `CompositeTelemetryProvider` implementa o padrão **Composite** do GoF (Gang of Four), permitindo tratar múltiplos providers como um único provider, mantendo a mesma interface.

## ✅ Vantagens

1. **Flexibilidade**: Use quantos providers precisar
2. **Resiliência**: Falhas em um provider não afetam os outros
3. **Desenvolvimento**: Veja logs no console E envie para produção
4. **Migração**: Migre gradualmente entre sistemas
5. **Testes**: Use providers diferentes em diferentes ambientes

## 📚 Referências

- [Padrão Composite](https://refactoring.guru/design-patterns/composite)
- [Strategy Pattern](https://refactoring.guru/design-patterns/strategy)

---

**Última Atualização**: 27 de Janeiro de 2026
