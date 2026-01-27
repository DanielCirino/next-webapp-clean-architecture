import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  initTelemetryClient,
  captureException,
  captureMessage,
  setTelemetryProvider,
} from '@/lib/telemetry/client';
import { SeverityLevel } from '@/lib/telemetry/types';
import { ConsoleTelemetryProvider } from '@/lib/telemetry/providers/console-provider';

describe('telemetry client', () => {
  beforeEach(() => {
    // Reset provider para console antes de cada teste
    setTelemetryProvider(new ConsoleTelemetryProvider());
  });

  describe('captureException', () => {
    it('should capture exceptions', () => {
      const error = new Error('Test error');
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      captureException(error);

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should capture exceptions with context', () => {
      const error = new Error('Test error');
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      captureException(error, { userId: '123' });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('captureMessage', () => {
    it('should capture messages with default level', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      captureMessage('Test message');

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should capture messages with custom level', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      captureMessage('Error message', SeverityLevel.Error);

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('setTelemetryProvider', () => {
    it('should allow setting custom provider', () => {
      const customProvider = new ConsoleTelemetryProvider();
      const initSpy = vi.spyOn(customProvider, 'init');

      setTelemetryProvider(customProvider);

      expect(initSpy).toHaveBeenCalled();
    });
  });
});
