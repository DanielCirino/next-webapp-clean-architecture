import type {
  TelemetryClientProvider,
  TelemetryContext,
  TelemetryEvent,
  Metric,
  Span,
} from './types';
import { SeverityLevel } from './types';
import { ConsoleTelemetryProvider } from './providers/console-provider';
import { SentryTelemetryProvider } from './providers/sentry-provider';
import { CompositeTelemetryProvider } from './providers/composite-provider';
import { env } from '@/lib/env/env';

/**
 * Provider padrão de telemetria client-side
 * Pode ser substituído chamando setProvider()
 */
let currentProvider: TelemetryClientProvider = new ConsoleTelemetryProvider();

/**
 * Inicializa o sistema de telemetria client-side
 * Tenta usar Sentry se disponível, caso contrário usa Console
 * 
 * @param provider - Provider específico para usar, ou undefined para auto-detecção
 * @param useMultipleProviders - Se true, usa múltiplos providers simultaneamente (Sentry + Console)
 */
export function initTelemetryClient(
  provider?: TelemetryClientProvider,
  useMultipleProviders = false,
): void {
  if (provider) {
    currentProvider = provider;
    currentProvider.init();
    return;
  }

  const providers: TelemetryClientProvider[] = [];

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
export function setTelemetryProvider(provider: TelemetryClientProvider): void {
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
 * Captura uma mensagem/log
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
 * Adiciona breadcrumb (rastro de navegação)
 */
export function addBreadcrumb(message: string, category?: string, level?: SeverityLevel): void {
  currentProvider.addBreadcrumb(message, category, level);
}

/**
 * Limpa o contexto
 */
export function clearContext(): void {
  currentProvider.clearContext();
}

/**
 * Hook para usar telemetria em componentes React
 */
export function useTelemetry() {
  return {
    captureException,
    captureMessage,
    captureEvent,
    captureMetric,
    startSpan,
    finishSpan,
    setContext,
    addBreadcrumb,
    clearContext,
  };
}
