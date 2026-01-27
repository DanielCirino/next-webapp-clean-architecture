/**
 * Níveis de severidade para logs e eventos
 */
export enum SeverityLevel {
  Debug = 'debug',
  Info = 'info',
  Warning = 'warning',
  Error = 'error',
  Fatal = 'fatal',
}

/**
 * Contexto adicional para eventos de telemetria
 */
export interface TelemetryContext {
  userId?: string;
  sessionId?: string;
  requestId?: string;
  [key: string]: unknown;
}

/**
 * Dados de um evento de telemetria
 */
export interface TelemetryEvent {
  message: string;
  level: SeverityLevel;
  context?: TelemetryContext;
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
  timestamp?: Date;
}

/**
 * Dados de uma métrica
 */
export interface Metric {
  name: string;
  value: number;
  unit?: string;
  tags?: Record<string, string>;
  timestamp?: Date;
}

/**
 * Dados de um span/trace
 */
export interface Span {
  name: string;
  startTime: Date;
  endTime?: Date;
  context?: TelemetryContext;
  tags?: Record<string, string>;
}

/**
 * Interface para providers de telemetria client-side
 */
export interface TelemetryClientProvider {
  /**
   * Inicializa o provider
   */
  init(config?: Record<string, unknown>): void;

  /**
   * Captura uma exceção
   */
  captureException(error: Error, context?: TelemetryContext): void;

  /**
   * Captura uma mensagem/log
   */
  captureMessage(message: string, level: SeverityLevel, context?: TelemetryContext): void;

  /**
   * Registra um evento customizado
   */
  captureEvent(event: TelemetryEvent): void;

  /**
   * Registra uma métrica
   */
  captureMetric(metric: Metric): void;

  /**
   * Inicia um span/trace
   */
  startSpan(name: string, context?: TelemetryContext): Span;

  /**
   * Finaliza um span/trace
   */
  finishSpan(span: Span): void;

  /**
   * Define contexto global
   */
  setContext(context: TelemetryContext): void;

  /**
   * Adiciona breadcrumb (rastro de navegação)
   */
  addBreadcrumb(message: string, category?: string, level?: SeverityLevel): void;

  /**
   * Limpa o contexto
   */
  clearContext(): void;
}

/**
 * Interface para providers de telemetria server-side
 */
export interface TelemetryServerProvider {
  /**
   * Inicializa o provider
   */
  init(config?: Record<string, unknown>): void;

  /**
   * Captura uma exceção
   */
  captureException(error: Error, context?: TelemetryContext): void;

  /**
   * Captura uma mensagem/log estruturado
   */
  captureMessage(message: string, level: SeverityLevel, context?: TelemetryContext): void;

  /**
   * Registra um evento customizado
   */
  captureEvent(event: TelemetryEvent): void;

  /**
   * Registra uma métrica
   */
  captureMetric(metric: Metric): void;

  /**
   * Inicia um span/trace
   */
  startSpan(name: string, context?: TelemetryContext): Span;

  /**
   * Finaliza um span/trace
   */
  finishSpan(span: Span): void;

  /**
   * Define contexto global
   */
  setContext(context: TelemetryContext): void;

  /**
   * Cria um logger estruturado
   */
  createLogger(name?: string): StructuredLogger;
}

/**
 * Interface para logger estruturado (server-side)
 */
export interface StructuredLogger {
  debug(message: string, context?: TelemetryContext): void;
  info(message: string, context?: TelemetryContext): void;
  warn(message: string, context?: TelemetryContext): void;
  error(message: string, error?: Error, context?: TelemetryContext): void;
  fatal(message: string, error?: Error, context?: TelemetryContext): void;
}
