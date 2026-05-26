import { maskSensitiveData } from './maskSensitiveData';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface Logger {
  readonly debug: (message: string, metadata?: unknown) => void;
  readonly info: (message: string, metadata?: unknown) => void;
  readonly warn: (message: string, metadata?: unknown) => void;
  readonly error: (message: string, metadata?: unknown) => void;
}

export interface LoggerOptions {
  readonly enabled?: boolean;
}

const writeLog = (level: LogLevel, enabled: boolean, message: string, metadata?: unknown): void => {
  if (!enabled) {
    return;
  }

  const sanitizedMetadata = metadata === undefined ? undefined : maskSensitiveData(metadata);
  const logMessage = `[APIFlow Guard] ${message}`;

  if (sanitizedMetadata === undefined) {
    console[level](logMessage);
    return;
  }

  console[level](logMessage, sanitizedMetadata);
};

export const createLogger = (options: LoggerOptions = {}): Logger => {
  const enabled = options.enabled ?? process.env.APIFLOW_LOGGING_ENABLED === 'true';

  return {
    debug(message: string, metadata?: unknown): void {
      writeLog('debug', enabled, message, metadata);
    },
    info(message: string, metadata?: unknown): void {
      writeLog('info', enabled, message, metadata);
    },
    warn(message: string, metadata?: unknown): void {
      writeLog('warn', enabled, message, metadata);
    },
    error(message: string, metadata?: unknown): void {
      writeLog('error', enabled, message, metadata);
    }
  };
};

export const logger = createLogger();
