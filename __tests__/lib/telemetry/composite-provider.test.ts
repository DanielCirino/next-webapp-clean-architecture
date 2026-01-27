import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CompositeTelemetryProvider } from '@/lib/telemetry/providers/composite-provider';
import { ConsoleTelemetryProvider } from '@/lib/telemetry/providers/console-provider';
import { SeverityLevel } from '@/lib/telemetry/types';

describe('CompositeTelemetryProvider', () => {
  let consoleProvider: ConsoleTelemetryProvider;
  let compositeProvider: CompositeTelemetryProvider;

  beforeEach(() => {
    consoleProvider = new ConsoleTelemetryProvider();
    compositeProvider = new CompositeTelemetryProvider(consoleProvider);
  });

  describe('initialization', () => {
    it('should initialize all providers', () => {
      const initSpy1 = vi.spyOn(consoleProvider, 'init');
      const provider2 = new ConsoleTelemetryProvider();
      const initSpy2 = vi.spyOn(provider2, 'init');

      const composite = new CompositeTelemetryProvider(consoleProvider, provider2);
      composite.init();

      expect(initSpy1).toHaveBeenCalled();
      expect(initSpy2).toHaveBeenCalled();
    });
  });

  describe('captureException', () => {
    it('should delegate to all providers', () => {
      const error = new Error('Test error');
      const captureSpy1 = vi.spyOn(consoleProvider, 'captureException');
      const provider2 = new ConsoleTelemetryProvider();
      const captureSpy2 = vi.spyOn(provider2, 'captureException');

      const composite = new CompositeTelemetryProvider(consoleProvider, provider2);
      composite.captureException(error);

      expect(captureSpy1).toHaveBeenCalledWith(error, undefined);
      expect(captureSpy2).toHaveBeenCalledWith(error, undefined);
    });

    it('should continue even if one provider fails', () => {
      const error = new Error('Test error');
      const failingProvider = {
        init: vi.fn(),
        captureException: vi.fn(() => {
          throw new Error('Provider failed');
        }),
        captureMessage: vi.fn(),
        captureEvent: vi.fn(),
        captureMetric: vi.fn(),
        startSpan: vi.fn(),
        finishSpan: vi.fn(),
        setContext: vi.fn(),
        clearContext: vi.fn(),
      } as unknown as ConsoleTelemetryProvider;

      const captureSpy = vi.spyOn(consoleProvider, 'captureException');

      const composite = new CompositeTelemetryProvider(consoleProvider, failingProvider);
      
      // Não deve lançar erro
      expect(() => composite.captureException(error)).not.toThrow();
      expect(captureSpy).toHaveBeenCalled();
    });
  });

  describe('captureMessage', () => {
    it('should delegate to all providers', () => {
      const message = 'Test message';
      const captureSpy1 = vi.spyOn(consoleProvider, 'captureMessage');
      const provider2 = new ConsoleTelemetryProvider();
      const captureSpy2 = vi.spyOn(provider2, 'captureMessage');

      const composite = new CompositeTelemetryProvider(consoleProvider, provider2);
      composite.captureMessage(message, SeverityLevel.Info);

      expect(captureSpy1).toHaveBeenCalledWith(message, SeverityLevel.Info, undefined);
      expect(captureSpy2).toHaveBeenCalledWith(message, SeverityLevel.Info, undefined);
    });
  });

  describe('addProvider', () => {
    it('should add a new provider', () => {
      const newProvider = new ConsoleTelemetryProvider();
      const initSpy = vi.spyOn(newProvider, 'init');

      compositeProvider.addProvider(newProvider);

      expect(compositeProvider.getProviders()).toContain(newProvider);
      expect(initSpy).toHaveBeenCalled();
    });
  });

  describe('removeProvider', () => {
    it('should remove a provider', () => {
      const provider2 = new ConsoleTelemetryProvider();
      compositeProvider.addProvider(provider2);

      expect(compositeProvider.getProviders()).toContain(provider2);

      compositeProvider.removeProvider(provider2);

      expect(compositeProvider.getProviders()).not.toContain(provider2);
    });
  });

  describe('createLogger', () => {
    it('should create a composite logger', () => {
      const provider2 = new ConsoleTelemetryProvider();
      const composite = new CompositeTelemetryProvider(consoleProvider, provider2);

      const logger = composite.createLogger('test');

      expect(logger).toBeDefined();
      expect(typeof logger.info).toBe('function');
      expect(typeof logger.error).toBe('function');
    });
  });
});
