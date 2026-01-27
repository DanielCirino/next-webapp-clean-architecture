import type {
  TelemetryClientProvider,
  TelemetryServerProvider,
  TelemetryContext,
  TelemetryEvent,
  Metric,
  Span,
  SeverityLevel,
  StructuredLogger,
} from '../types';

/**
 * Logger estruturado usando Sentry
 */
class SentryStructuredLogger implements StructuredLogger {
  constructor(private name?: string) {}

  private getSentry() {
    // Importação dinâmica para evitar erro se Sentry não estiver instalado
    try {
      return require('@sentry/nextjs');
    } catch {
      return null;
    }
  }

  private capture(level: SeverityLevel, message: string, error?: Error, context?: TelemetryContext): void {
    const Sentry = this.getSentry();
    if (!Sentry) return;

    const extra = this.name ? { logger: this.name, ...context } : context;

    if (error) {
      Sentry.captureException(error, {
        level: this.mapSeverity(level),
        tags: extra as Record<string, string>,
      });
    } else {
      Sentry.captureMessage(message, {
        level: this.mapSeverity(level),
        extra,
      });
    }
  }

  private mapSeverity(level: SeverityLevel): 'debug' | 'info' | 'warning' | 'error' | 'fatal' {
    switch (level) {
      case SeverityLevel.Debug:
        return 'debug';
      case SeverityLevel.Info:
        return 'info';
      case SeverityLevel.Warning:
        return 'warning';
      case SeverityLevel.Error:
        return 'error';
      case SeverityLevel.Fatal:
        return 'fatal';
      default:
        return 'info';
    }
  }

  debug(message: string, context?: TelemetryContext): void {
    this.capture(SeverityLevel.Debug, message, undefined, context);
  }

  info(message: string, context?: TelemetryContext): void {
    this.capture(SeverityLevel.Info, message, undefined, context);
  }

  warn(message: string, context?: TelemetryContext): void {
    this.capture(SeverityLevel.Warning, message, undefined, context);
  }

  error(message: string, error?: Error, context?: TelemetryContext): void {
    this.capture(SeverityLevel.Error, message, error, context);
  }

  fatal(message: string, error?: Error, context?: TelemetryContext): void {
    this.capture(SeverityLevel.Fatal, message, error, context);
  }
}

/**
 * Provider de telemetria usando Sentry
 */
export class SentryTelemetryProvider implements TelemetryClientProvider, TelemetryServerProvider {
  private getSentry() {
    try {
      return require('@sentry/nextjs');
    } catch {
      return null;
    }
  }

  init(config?: Record<string, unknown>): void {
    const Sentry = this.getSentry();
    if (!Sentry) {
      console.warn('[Telemetry] Sentry not available. Install @sentry/nextjs to use Sentry provider.');
      return;
    }
    // Sentry já é inicializado nos arquivos sentry.client.config.ts e sentry.server.config.ts
  }

  captureException(error: Error, context?: TelemetryContext): void {
    const Sentry = this.getSentry();
    if (!Sentry) return;

    Sentry.captureException(error, {
      extra: context,
    });
  }

  captureMessage(message: string, level: SeverityLevel, context?: TelemetryContext): void {
    const Sentry = this.getSentry();
    if (!Sentry) return;

    Sentry.captureMessage(message, {
      level: this.mapSeverity(level),
      extra: context,
    });
  }

  captureEvent(event: TelemetryEvent): void {
    const Sentry = this.getSentry();
    if (!Sentry) return;

    Sentry.captureMessage(event.message, {
      level: this.mapSeverity(event.level),
      tags: event.tags,
      extra: { ...event.context, ...event.extra },
    });
  }

  captureMetric(metric: Metric): void {
    const Sentry = this.getSentry();
    if (!Sentry) return;

    // Sentry não tem suporte nativo a métricas, então usamos eventos
    Sentry.captureMessage(`Metric: ${metric.name} = ${metric.value}${metric.unit || ''}`, {
      level: 'info',
      tags: metric.tags,
      extra: {
        metric: true,
        value: metric.value,
        unit: metric.unit,
      },
    });
  }

  startSpan(name: string, context?: TelemetryContext): Span {
    const Sentry = this.getSentry();
    const span = Sentry?.startSpan?.({ name, op: name });

    return {
      name,
      startTime: new Date(),
      context,
      // Armazena o span do Sentry para uso posterior
      ...(span && { _sentrySpan: span }),
    } as Span & { _sentrySpan?: unknown };
  }

  finishSpan(span: Span): void {
    const Sentry = this.getSentry();
    const sentrySpan = (span as Span & { _sentrySpan?: unknown })?._sentrySpan;

    if (Sentry && sentrySpan && typeof (sentrySpan as { end?: () => void }).end === 'function') {
      (sentrySpan as { end: () => void }).end();
    }
  }

  setContext(context: TelemetryContext): void {
    const Sentry = this.getSentry();
    if (!Sentry) return;

    Sentry.setContext('telemetry', context);
  }

  addBreadcrumb(message: string, category?: string, level?: SeverityLevel): void {
    const Sentry = this.getSentry();
    if (!Sentry) return;

    Sentry.addBreadcrumb({
      message,
      category,
      level: this.mapSeverity(level || SeverityLevel.Info),
    });
  }

  clearContext(): void {
    const Sentry = this.getSentry();
    if (!Sentry) return;

    Sentry.setContext('telemetry', {});
  }

  createLogger(name?: string): StructuredLogger {
    return new SentryStructuredLogger(name);
  }

  private mapSeverity(level: SeverityLevel): 'debug' | 'info' | 'warning' | 'error' | 'fatal' {
    switch (level) {
      case SeverityLevel.Debug:
        return 'debug';
      case SeverityLevel.Info:
        return 'info';
      case SeverityLevel.Warning:
        return 'warning';
      case SeverityLevel.Error:
        return 'error';
      case SeverityLevel.Fatal:
        return 'fatal';
      default:
        return 'info';
    }
  }
}
