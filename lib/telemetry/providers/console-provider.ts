import type {
  TelemetryClientProvider,
  TelemetryServerProvider,
  TelemetryContext,
  TelemetryEvent,
  Metric,
  Span,
  StructuredLogger,
} from '../types';
import { SeverityLevel } from '../types';

/**
 * Logger estruturado usando console (para desenvolvimento)
 */
class ConsoleStructuredLogger implements StructuredLogger {
  constructor(private name?: string) {}

  private formatMessage(level: string, message: string, context?: TelemetryContext): string {
    const prefix = this.name ? `[${this.name}]` : '';
    const contextStr = context ? ` ${JSON.stringify(context)}` : '';
    return `${prefix} [${level.toUpperCase()}] ${message}${contextStr}`;
  }

  debug(message: string, context?: TelemetryContext): void {
    console.debug(this.formatMessage('debug', message, context));
  }

  info(message: string, context?: TelemetryContext): void {
    console.info(this.formatMessage('info', message, context));
  }

  warn(message: string, context?: TelemetryContext): void {
    console.warn(this.formatMessage('warn', message, context));
  }

  error(message: string, error?: Error, context?: TelemetryContext): void {
    console.error(this.formatMessage('error', message, context), error);
  }

  fatal(message: string, error?: Error, context?: TelemetryContext): void {
    console.error(this.formatMessage('fatal', message, context), error);
  }
}

/**
 * Provider de telemetria usando console (para desenvolvimento/testes)
 */
export class ConsoleTelemetryProvider implements TelemetryClientProvider, TelemetryServerProvider {
  private context: TelemetryContext = {};
  private breadcrumbs: Array<{ message: string; category?: string; level?: SeverityLevel; timestamp: Date }> = [];

  init(): void {
    // Nada a fazer para console
  }

  captureException(error: Error, context?: TelemetryContext): void {
    console.error('[TELEMETRY] Exception captured:', error, {
      ...this.context,
      ...context,
    });
  }

  captureMessage(message: string, level: SeverityLevel, context?: TelemetryContext): void {
    const logMethod = level === SeverityLevel.Error || level === SeverityLevel.Fatal ? console.error : console.log;
    logMethod(`[TELEMETRY] [${level.toUpperCase()}] ${message}`, {
      ...this.context,
      ...context,
    });
  }

  captureEvent(event: TelemetryEvent): void {
    console.log('[TELEMETRY] Event:', {
      message: event.message,
      level: event.level,
      context: { ...this.context, ...event.context },
      tags: event.tags,
      extra: event.extra,
      timestamp: event.timestamp || new Date(),
    });
  }

  captureMetric(metric: Metric): void {
    console.log('[TELEMETRY] Metric:', {
      name: metric.name,
      value: metric.value,
      unit: metric.unit,
      tags: metric.tags,
      timestamp: metric.timestamp || new Date(),
    });
  }

  startSpan(name: string, context?: TelemetryContext): Span {
    return {
      name,
      startTime: new Date(),
      context: { ...this.context, ...context },
    };
  }

  finishSpan(span: Span): void {
    const duration = span.endTime
      ? span.endTime.getTime() - span.startTime.getTime()
      : new Date().getTime() - span.startTime.getTime();
    console.log(`[TELEMETRY] Span "${span.name}" finished in ${duration}ms`, span.context);
  }

  setContext(context: TelemetryContext): void {
    this.context = { ...this.context, ...context };
  }

  addBreadcrumb(message: string, category?: string, level?: SeverityLevel): void {
    this.breadcrumbs.push({
      message,
      category,
      level,
      timestamp: new Date(),
    });
    // Limita a 50 breadcrumbs
    if (this.breadcrumbs.length > 50) {
      this.breadcrumbs.shift();
    }
  }

  clearContext(): void {
    this.context = {};
    this.breadcrumbs = [];
  }

  createLogger(name?: string): StructuredLogger {
    return new ConsoleStructuredLogger(name);
  }
}
