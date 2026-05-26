export const REPORT_SANITIZER_MODULE = 'reportSanitizer' as const;

export const MASKED_VALUE = '***MASKED***' as const;

const sensitiveKeys = new Set([
  'password',
  'token',
  'accesstoken',
  'refreshtoken',
  'authorization',
  'bearer',
  'jwt',
  'secret',
  'apikey',
  'xapikey'
]);

const jwtLikePattern = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

const normalizeKey = (key: string): string => key.replace(/[-_\s]/g, '').toLowerCase();

const isSensitiveKey = (key: string): boolean => sensitiveKeys.has(normalizeKey(key));

const sanitizeString = (value: string): string => {
  if (/Authorization:\s*Bearer\s+\S+/i.test(value)) {
    return value.replace(/Bearer\s+\S+/i, 'Bearer ***MASKED***');
  }

  if (/^Bearer\s+.+/i.test(value)) {
    return 'Bearer ***MASKED***';
  }

  if (jwtLikePattern.test(value) && !/^\d+\.\d+\.\d+$/.test(value)) {
    return MASKED_VALUE;
  }

  return value;
};

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

export class ReportSanitizer {
  sanitize<TValue>(value: TValue): TValue {
    return this.sanitizeValue(value) as TValue;
  }

  private sanitizeValue(value: unknown): unknown {
    if (value === null || value === undefined) {
      return value;
    }

    if (typeof value === 'string') {
      return sanitizeString(value);
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.sanitizeValue(item));
    }

    if (isPlainObject(value)) {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          isSensitiveKey(key) ? MASKED_VALUE : this.sanitizeValue(item)
        ])
      );
    }

    return value;
  }
}

export const sanitizeReportData = <TValue>(value: TValue): TValue => {
  return new ReportSanitizer().sanitize(value);
};
