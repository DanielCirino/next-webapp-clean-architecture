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
 * Logger estruturado composto que delega para múltiplos loggers
 */
class CompositeStructuredLogger implements StructuredLogger {
  constructor(private loggers: StructuredLogger[]) {}

  debug(message: string, context?: TelemetryContext): void {
    this.loggers.forEach((logger) => {
      try {
        logger.debug(message, context);
      } catch {
        // Ignora erros de loggers individuais
      }
    });
  }

  info(message: string, context?: TelemetryContext): void {
    this.loggers.forEach((logger) => {
      try {
        logger.info(message, context);
      } catch {
        // Ignora erros de loggers individuais
      }
    });
  }

  warn(message: string, context?: TelemetryContext): void {
    this.loggers.forEach((logger) => {
      try {
        logger.warn(message, context);
      } catch {
        // Ignora erros de loggers individuais
      }
    });
  }

  error(message: string, error?: Error, context?: TelemetryContext): void {
    this.loggers.forEach((logger) => {
      try {
        logger.error(message, error, context);
      } catch {
        // Ignora erros de loggers individuais
      }
    });
  }

  fatal(message: string, error?: Error, context?: TelemetryContext): void {
    this.loggers.forEach((logger) => {
      try {
        logger.fatal(message, error, context);
      } catch {
        // Ignora erros de loggers individuais
      }
    });
  }
}

/**
 * Provider composto que delega para múltiplos providers
 * Útil para enviar telemetria para múltiplos sistemas simultaneamente
 */
export class CompositeTelemetryProvider implements TelemetryClientProvider, TelemetryServerProvider {
  private providers: Array<TelemetryClientProvider | TelemetryServerProvider> = [];

  /**
   * Cria um provider composto com múltiplos providers
   */
  constructor(...providers: Array<TelemetryClientProvider | TelemetryServerProvider>) {
    this.providers = providers;
  }

  /**
   * Adiciona um provider ao conjunto
   */
  addProvider(provider: TelemetryClientProvider | TelemetryServerProvider): void {
    this.providers.push(provider);
    provider.init();
  }

  /**
   * Remove um provider do conjunto
   */
  removeProvider(provider: TelemetryClientProvider | TelemetryServerProvider): void {
    const index = this.providers.indexOf(provider);
    if (index > -1) {
      this.providers.splice(index, 1);
    }
  }

  /**
   * Retorna a lista de providers ativos
   */
  getProviders(): Array<TelemetryClientProvider | TelemetryServerProvider> {
    return [...this.providers];
  }

  init(config?: Record<string, unknown>): void {
    this.providers.forEach((provider) => {
      try {
        provider.init(config);
      } catch (error) {
        // Log erro mas continua com outros providers
        console.warn('[CompositeTelemetryProvider] Failed to init provider:', error);
      }
    });
  }

  captureException(error: Error, context?: TelemetryContext): void {
    this.providers.forEach((provider) => {
      try {
        provider.captureException(error, context);
      } catch {
        // Ignora erros de providers individuais para não quebrar outros
      }
    });
  }

  captureMessage(message: string, level: SeverityLevel, context?: TelemetryContext): void {
    this.providers.forEach((provider) => {
      try {
        provider.captureMessage(message, level, context);
      } catch {
        // Ignora erros de providers individuais
      }
    });
  }

  captureEvent(event: TelemetryEvent): void {
    this.providers.forEach((provider) => {
      try {
        provider.captureEvent(event);
      } catch {
        // Ignora erros de providers individuais
      }
    });
  }

  captureMetric(metric: Metric): void {
    this.providers.forEach((provider) => {
      try {
        provider.captureMetric(metric);
      } catch {
        // Ignora erros de providers individuais
      }
    });
  }

  startSpan(name: string, context?: TelemetryContext): Span {
    // Retorna o primeiro span válido (ou cria um básico)
    // Em um cenário real, você pode querer rastrear múltiplos spans
    for (const provider of this.providers) {
      try {
        const span = provider.startSpan(name, context);
        if (span) {
          return span;
        }
      } catch {
        // Continua para o próximo provider
      }
    }

    // Fallback: cria um span básico
    return {
      name,
      startTime: new Date(),
      context,
    };
  }

  finishSpan(span: Span): void {
    this.providers.forEach((provider) => {
      try {
        provider.finishSpan(span);
      } catch {
        // Ignora erros de providers individuais
      }
    });
  }

  setContext(context: TelemetryContext): void {
    this.providers.forEach((provider) => {
      try {
        provider.setContext(context);
      } catch {
        // Ignora erros de providers individuais
      }
    });
  }

  addBreadcrumb(message: string, category?: string, level?: SeverityLevel): void {
    this.providers.forEach((provider) => {
      try {
        // Apenas providers client-side têm addBreadcrumb
        if ('addBreadcrumb' in provider) {
          provider.addBreadcrumb(message, category, level);
        }
      } catch {
        // Ignora erros de providers individuais
      }
    });
  }

  clearContext(): void {
    this.providers.forEach((provider) => {
      try {
        provider.clearContext();
      } catch {
        // Ignora erros de providers individuais
      }
    });
  }

  createLogger(name?: string): StructuredLogger {
    const loggers = this.providers
      .filter((provider): provider is TelemetryServerProvider => 'createLogger' in provider)
      .map((provider) => {
        try {
          return provider.createLogger(name);
        } catch {
          return null;
        }
      })
      .filter((logger): logger is StructuredLogger => logger !== null);

    if (loggers.length === 0) {
      // Fallback: cria um logger básico que usa console
      return {
        debug: () => {},
        info: () => {},
        warn: () => {},
        error: () => {},
        fatal: () => {},
      };
    }

    return new CompositeStructuredLogger(loggers);
  }
}
