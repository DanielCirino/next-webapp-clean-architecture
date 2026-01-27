import type {
  TelemetryServerProvider,
  TelemetryContext,
  TelemetryEvent,
  Metric,
  Span,
  SeverityLevel,
  StructuredLogger,
} from './types';
import { ConsoleTelemetryProvider } from './providers/console-provider';
import { SentryTelemetryProvider } from './providers/sentry-provider';
import { OpenTelemetryTelemetryProvider } from './providers/opentelemetry-provider';
import { CompositeTelemetryProvider } from './providers/composite-provider';
import { env } from '@/lib/env/env';

/**
 * Provider padrão de telemetria server-side
 * Pode ser substituído chamando setProvider()
 */
let currentProvider: TelemetryServerProvider = new ConsoleTelemetryProvider();

/**
 * Inicializa o sistema de telemetria server-side
 * Tenta usar Sentry ou OpenTelemetry se disponíveis, caso contrário usa Console
 * 
 * @param provider - Provider específico para usar, ou undefined para auto-detecção
 * @param useMultipleProviders - Se true, usa múltiplos providers simultaneamente
 */
export function initTelemetryServer(
  provider?: TelemetryServerProvider,
  useMultipleProviders = false,
): void {
  if (provider) {
    currentProvider = provider;
    currentProvider.init();
    return;
  }

  const providers: TelemetryServerProvider[] = [];

  // Sempre adiciona console para desenvolvimento
  if (env.NODE_ENV === 'development' || useMultipleProviders) {
    providers.push(new ConsoleTelemetryProvider());
  }

  // Adiciona Sentry se disponível
  if (env.NEXT_PUBLIC_SENTRY_DSN) {
    try {
      providers.push(new SentryTelemetryProvider());
    } catch {
      // Sentry não disponível, continua sem ele
    }
  }

  // Adiciona OpenTelemetry se disponível
  try {
    require('@opentelemetry/api');
    providers.push(new OpenTelemetryTelemetryProvider());
  } catch {
    // OpenTelemetry não disponível, continua sem ele
  }

  // Se temos múltiplos providers, usa composite
  if (providers.length > 1) {
    currentProvider = new CompositeTelemetryProvider(...providers);
  } else if (providers.length === 1) {
    currentProvider = providers[0];
  } else {
    // Fallback: sempre tem pelo menos console
    currentProvider = new ConsoleTelemetryProvider();
  }

  currentProvider.init();
}

/**
 * Define um provider customizado de telemetria
 */
export function setTelemetryProvider(provider: TelemetryServerProvider): void {
  currentProvider = provider;
  currentProvider.init();
}

/**
 * Captura uma exceção
 */
export function captureException(error: Error, context?: TelemetryContext): void {
  currentProvider.captureException(error, context);
}

/**
 * Captura uma mensagem/log estruturado
 */
export function captureMessage(message: string, level: SeverityLevel = SeverityLevel.Info, context?: TelemetryContext): void {
  currentProvider.captureMessage(message, level, context);
}

/**
 * Registra um evento customizado
 */
export function captureEvent(event: TelemetryEvent): void {
  currentProvider.captureEvent(event);
}

/**
 * Registra uma métrica
 */
export function captureMetric(metric: Metric): void {
  currentProvider.captureMetric(metric);
}

/**
 * Inicia um span/trace
 */
export function startSpan(name: string, context?: TelemetryContext): Span {
  return currentProvider.startSpan(name, context);
}

/**
 * Finaliza um span/trace
 */
export function finishSpan(span: Span): void {
  currentProvider.finishSpan(span);
}

/**
 * Define contexto global
 */
export function setContext(context: TelemetryContext): void {
  currentProvider.setContext(context);
}

/**
 * Cria um logger estruturado
 */
export function createLogger(name?: string): StructuredLogger {
  return currentProvider.createLogger(name);
}

/**
 * Helper para criar logger com contexto pré-definido
 */
export function createContextualLogger(name: string, baseContext: TelemetryContext): StructuredLogger {
  const logger = createLogger(name);
  setContext(baseContext);
  return logger;
}
