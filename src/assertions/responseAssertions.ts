export const RESPONSE_ASSERTIONS_MODULE = 'responseAssertions' as const;

export const assertDefined = <TValue>(
  value: TValue | null | undefined,
  message = 'Expected value to be defined'
): TValue => {
  if (value === null || value === undefined) {
    throw new Error(message);
  }

  return value;
};

export const assertNonEmptyArray = <TValue>(
  value: readonly TValue[],
  message = 'Expected array to contain at least one item'
): readonly TValue[] => {
  if (value.length === 0) {
    throw new Error(message);
  }

  return value;
};

export const assertPositiveNumber = (
  value: number,
  message = 'Expected number to be positive'
): number => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(message);
  }

  return value;
};

export const assertNonNegativeNumber = (
  value: number,
  message = 'Expected number to be non-negative'
): number => {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(message);
  }

  return value;
};

export const assertNonEmptyString = (
  value: string,
  message = 'Expected string to contain a value'
): string => {
  if (value.trim().length === 0) {
    throw new Error(message);
  }

  return value;
};
