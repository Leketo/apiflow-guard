export enum FlowStatus {
  PASSED = 'PASSED',
  FAILED = 'FAILED'
}

export enum FlowStepStatus {
  PASSED = 'PASSED',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED'
}

export interface AuthenticatedCartFlowInput {
  readonly username?: string;
  readonly password?: string;
  readonly productLimit?: number;
}

export interface FlowStepResult {
  readonly name: string;
  readonly status: FlowStepStatus;
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly durationMs: number;
  readonly message?: string;
}

export interface AuthenticatedCartFlowSummary {
  readonly authenticatedUserId?: number;
  readonly authenticatedUsername?: string;
  readonly productsCount?: number;
  readonly cartsCount?: number;
  readonly totalCartProducts?: number;
}

export interface AuthenticatedCartFlowResult {
  readonly flowName: string;
  readonly status: FlowStatus;
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly durationMs: number;
  readonly steps: readonly FlowStepResult[];
  readonly summary: AuthenticatedCartFlowSummary;
  readonly error?: string;
}
