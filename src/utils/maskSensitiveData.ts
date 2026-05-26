const MASK = '***';

const sensitiveKeys = new Set([
  'token',
  'accesstoken',
  'refreshtoken',
  'authorization',
  'password',
  'secret'
]);

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const isSensitiveKey = (key: string): boolean => {
  return sensitiveKeys.has(key.replace(/[-_\s]/g, '').toLowerCase());
};

export const maskSensitiveData = <TValue>(value: TValue): TValue => {
  if (Array.isArray(value)) {
    return value.map((item) => maskSensitiveData(item)) as TValue;
  }

  if (!isPlainObject(value)) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      isSensitiveKey(key) ? MASK : maskSensitiveData(item)
    ])
  ) as TValue;
};
