import type {
  TelemetryServerProvider,
  TelemetryContext,
  TelemetryEvent,
  Metric,
  Span,
  SeverityLevel,
  StructuredLogger,
} from '../types';

/**
 * Logger estruturado usando OpenTelemetry/Pino
 */
class OpenTelemetryStructuredLogger implements StructuredLogger {
  private pinoLogger: ReturnType<typeof import('pino')>['default'] | null = null;

  constructor(private name?: string) {
    try {
      const pino = require('pino');
      this.pinoLogger = pino({
        name: name || 'app',
        level: process.env.LOG_LEVEL || 'info',
      });
    } catch {
      // Pino não disponível, usar console como fallback
      this.pinoLogger = null;
    }
  }

  private log(level: string, message: string, error?: Error, context?: TelemetryContext): void {
    if (this.pinoLogger) {
      const logData = {
        ...context,
        ...(error && { err: error }),
      };

      switch (level) {
        case 'debug':
          this.pinoLogger.debug(logData, message);
          break;
        case 'info':
          this.pinoLogger.info(logData, message);
          break;
        case 'warn':
          this.pinoLogger.warn(logData, message);
          break;
        case 'error':
          this.pinoLogger.error(logData, message);
          break;
        case 'fatal':
          this.pinoLogger.fatal(logData, message);
          break;
      }
    } else {
      // Fallback para console
      const consoleMethod = level === 'error' || level === 'fatal' ? console.error : console.log;
      consoleMethod(`[${level.toUpperCase()}] ${message}`, { ...context, error });
    }
  }

  debug(message: string, context?: TelemetryContext): void {
    this.log('debug', message, undefined, context);
  }

  info(message: string, context?: TelemetryContext): void {
    this.log('info', message, undefined, context);
  }

  warn(message: string, context?: TelemetryContext): void {
    this.log('warn', message, undefined, context);
  }

  error(message: string, error?: Error, context?: TelemetryContext): void {
    this.log('error', message, error, context);
  }

  fatal(message: string, error?: Error, context?: TelemetryContext): void {
    this.log('fatal', message, error, context);
  }
}

/**
 * Provider de telemetria usando OpenTelemetry (server-side apenas)
 */
export class OpenTelemetryTelemetryProvider implements TelemetryServerProvider {
  private context: TelemetryContext = {};

  init(): void {
    // OpenTelemetry deve ser inicializado separadamente
    // Este provider apenas usa as APIs do OpenTelemetry se disponíveis
  }

  captureException(error: Error, context?: TelemetryContext): void {
    const api = this.getOpenTelemetryAPI();
    if (api) {
      api.diag.error('Exception captured', { ...this.context, ...context, error });
    }
  }

  captureMessage(message: string, level: SeverityLevel, context?: TelemetryContext): void {
    const api = this.getOpenTelemetryAPI();
    if (api) {
      const logLevel = level === SeverityLevel.Error || level === SeverityLevel.Fatal ? 'error' : 'info';
      api.diag[logLevel](message, { ...this.context, ...context });
    }
  }

  captureEvent(event: TelemetryEvent): void {
    const api = this.getOpenTelemetryAPI();
    if (api) {
      api.diag.info('Event captured', {
        message: event.message,
        level: event.level,
        ...this.context,
        ...event.context,
        tags: event.tags,
        extra: event.extra,
      });
    }
  }

  captureMetric(metric: Metric): void {
    const api = this.getOpenTelemetryAPI();
    if (api && api.metrics) {
      // OpenTelemetry metrics API
      const meter = api.metrics.getMeter('app-metrics');
      const counter = meter.createCounter(metric.name, {
        description: `Metric: ${metric.name}`,
      });
      counter.add(metric.value, metric.tags || {});
    }
  }

  startSpan(name: string, context?: TelemetryContext): Span {
    const api = this.getOpenTelemetryAPI();
    const span = api?.trace?.getActiveSpan?.();

    return {
      name,
      startTime: new Date(),
      context: { ...this.context, ...context },
      ...(span && { _otelSpan: span }),
    } as Span & { _otelSpan?: unknown };
  }

  finishSpan(span: Span): void {
    const otelSpan = (span as Span & { _otelSpan?: unknown })?._otelSpan;
    if (otelSpan && typeof (otelSpan as { end?: () => void }).end === 'function') {
      (otelSpan as { end: () => void }).end();
    }
  }

  setContext(context: TelemetryContext): void {
    this.context = { ...this.context, ...context };
  }

  createLogger(name?: string): StructuredLogger {
    return new OpenTelemetryStructuredLogger(name);
  }

  private getOpenTelemetryAPI() {
    try {
      return require('@opentelemetry/api');
    } catch {
      return null;
    }
  }
}
