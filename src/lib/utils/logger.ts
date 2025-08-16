export type LogLevel = 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';

const LOG_LEVELS: Record<LogLevel, number> = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

interface LogEntry {
  level: LogLevel;
  message: string;
  data?: any;
  timestamp: string;
}

export const createLogger = (currentLevel: LogLevel = 'INFO') => {
  const logs: LogEntry[] = [];

  const log = (level: LogLevel, message: string, data?: any): void => {
    if (LOG_LEVELS[level] <= LOG_LEVELS[currentLevel]) {
      const entry: LogEntry = {
        level,
        message,
        data,
        timestamp: new Date().toISOString(),
      };
      logs.push(entry);
      if (process.env.NODE_ENV === 'development') {
        const logData = data ? ` | Data: ${JSON.stringify(data)}` : '';
        // eslint-disable-next-line no-console
        console.log(`[${entry.timestamp}] ${level}: ${message}${logData}`);
      }
    }
  };

  return {
    error: (message: string, data?: any) => log('ERROR', message, data),
    warn: (message: string, data?: any) => log('WARN', message, data),
    info: (message: string, data?: any) => log('INFO', message, data),
    debug: (message: string, data?: any) => log('DEBUG', message, data),
    getLogs: () => [...logs],
    clearLogs: () => logs.splice(0, logs.length),
  };
};
