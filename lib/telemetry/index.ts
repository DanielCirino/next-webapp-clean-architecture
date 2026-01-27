/**
 * Exportações principais do módulo de telemetria
 */

// Types
export type {
  TelemetryClientProvider,
  TelemetryServerProvider,
  TelemetryContext,
  TelemetryEvent,
  Metric,
  Span,
  StructuredLogger,
} from './types';

export { SeverityLevel } from './types';

// Client-side
export {
  initTelemetryClient,
  setTelemetryProvider as setTelemetryClientProvider,
  captureException,
  captureMessage,
  captureEvent,
  captureMetric,
  startSpan,
  finishSpan,
  setContext,
  addBreadcrumb,
  clearContext,
  useTelemetry,
} from './client';

// Server-side
export {
  initTelemetryServer,
  setTelemetryProvider as setTelemetryServerProvider,
  createLogger,
  createContextualLogger,
} from './server';

// Providers
export { ConsoleTelemetryProvider } from './providers/console-provider';
export { SentryTelemetryProvider } from './providers/sentry-provider';
export { OpenTelemetryTelemetryProvider } from './providers/opentelemetry-provider';
export { CompositeTelemetryProvider } from './providers/composite-provider';
