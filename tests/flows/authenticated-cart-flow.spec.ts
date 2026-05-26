import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AuthenticatedCartFlow,
  AUTHENTICATED_CART_FLOW_NAME,
  authenticatedCartFlowSteps,
  type AuthenticatedCartFlowDependencies
} from '../../src/flows/authenticatedCartFlow';
import { FlowStatus, FlowStepStatus } from '../../src/types/flow.types';
import {
  assertFlowHasStep,
  assertFlowPassed,
  assertFlowStepPassed
} from '../../src/assertions/flowAssertions';
import type { AuthSession, AuthenticatedUser } from '../../src/types/auth.types';
import type { CartsResponse } from '../../src/types/cart.types';
import type { ProductsResponse } from '../../src/types/product.types';
import { ReportBuilder } from '../../src/reporting/reportBuilder';
import { ReportWriter } from '../../src/reporting/reportWriter';

const session: AuthSession = {
  userId: 1,
  username: 'emilys',
  email: 'emily@example.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  accessToken: 'access-token',
  refreshToken: 'refresh-token'
};

const currentUser: AuthenticatedUser = {
  id: 1,
  username: 'emilys',
  email: 'emily@example.com',
  firstName: 'Emily',
  lastName: 'Johnson'
};

const productsResponse: ProductsResponse = {
  products: [
    {
      id: 1,
      title: 'Product 1',
      price: 10,
      category: 'test'
    },
    {
      id: 2,
      title: 'Product 2',
      price: 20,
      category: 'test'
    }
  ],
  total: 2,
  skip: 0,
  limit: 30
};

const cartsResponse: CartsResponse = {
  carts: [
    {
      id: 1,
      userId: 1,
      products: [
        {
          id: 1,
          quantity: 2
        },
        {
          id: 2,
          quantity: 1
        }
      ],
      totalProducts: 2,
      totalQuantity: 3
    }
  ],
  total: 1,
  skip: 0,
  limit: 20
};

const createNow = () => {
  let current = Date.UTC(2026, 0, 1, 0, 0, 0);

  return vi.fn(() => {
    current += 10;
    return current;
  });
};

const createFlow = (overrides: Partial<AuthenticatedCartFlowDependencies> = {}) =>
  new AuthenticatedCartFlow({
    authService: {
      login: vi.fn(async () => session)
    },
    userService: {
      getAuthenticatedUser: vi.fn(async () => currentUser)
    },
    productService: {
      getProducts: vi.fn(async () => productsResponse)
    },
    cartService: {
      getUserCarts: vi.fn(async () => cartsResponse)
    },
    now: createNow(),
    ...overrides
  });

let tempDirs: string[] = [];

describe('AuthenticatedCartFlow', () => {
  afterEach(async () => {
    await Promise.all(tempDirs.map((dir) => rm(dir, { recursive: true, force: true })));
    tempDirs = [];
  });

  it('exposes the flow name', () => {
    expect(AUTHENTICATED_CART_FLOW_NAME).toBe('AuthenticatedCartFlow');
  });

  it('completes successfully when all services respond correctly', async () => {
    const flow = createFlow();

    const result = await flow.run();

    assertFlowPassed(result);
    expect(result.status).toBe(FlowStatus.PASSED);
    expect(result.steps).toHaveLength(5);
    expect(result.summary).toEqual({
      authenticatedUserId: 1,
      authenticatedUsername: 'emilys',
      productsCount: 2,
      cartsCount: 1,
      totalCartProducts: 2
    });
  });

  it('registers executed steps with useful messages', async () => {
    const flow = createFlow();

    const result = await flow.run();

    assertFlowHasStep(result, authenticatedCartFlowSteps.login);
    assertFlowStepPassed(result, authenticatedCartFlowSteps.getProducts);
    expect(result.steps.every((step) => step.durationMs >= 0)).toBe(true);
    expect(result.steps.map((step) => step.status)).toEqual([
      FlowStepStatus.PASSED,
      FlowStepStatus.PASSED,
      FlowStepStatus.PASSED,
      FlowStepStatus.PASSED,
      FlowStepStatus.PASSED
    ]);
    expect(result.steps[0]?.message).toContain('Authenticated as');
  });

  it('builds a summary without exposing tokens', async () => {
    const flow = createFlow();

    const resultText = JSON.stringify(await flow.run());

    expect(resultText).not.toContain(session.accessToken);
    expect(resultText).not.toContain(session.refreshToken);
  });

  it('marks the flow as failed when login fails', async () => {
    const flow = createFlow({
      authService: {
        login: vi.fn(async () => {
          throw new Error('Invalid credentials');
        })
      }
    });

    const result = await flow.run();

    expect(result.status).toBe(FlowStatus.FAILED);
    expect(result.error).toBe('Invalid credentials');
    expect(result.steps).toHaveLength(1);
    expect(result.steps[0]).toMatchObject({
      name: authenticatedCartFlowSteps.login,
      status: FlowStepStatus.FAILED
    });
  });

  it('marks the flow as failed when authenticated user lookup fails', async () => {
    const flow = createFlow({
      userService: {
        getAuthenticatedUser: vi.fn(async () => {
          throw new Error('Current user failed');
        })
      }
    });

    const result = await flow.run();

    expect(result.status).toBe(FlowStatus.FAILED);
    expect(result.error).toBe('Current user failed');
    expect(result.steps.at(-1)).toMatchObject({
      name: authenticatedCartFlowSteps.getAuthenticatedUser,
      status: FlowStepStatus.FAILED
    });
  });

  it('marks the flow as failed when products are empty', async () => {
    const flow = createFlow({
      productService: {
        getProducts: vi.fn(async () => ({
          ...productsResponse,
          products: []
        }))
      }
    });

    const result = await flow.run();

    expect(result.status).toBe(FlowStatus.FAILED);
    expect(result.error).toBe('Products list must not be empty');
    expect(result.steps.at(-1)).toMatchObject({
      name: authenticatedCartFlowSteps.getProducts,
      status: FlowStepStatus.FAILED
    });
  });

  it('marks the flow as failed when carts response is invalid', async () => {
    const flow = createFlow({
      cartService: {
        getUserCarts: vi.fn(async () => ({
          ...cartsResponse,
          carts: [
            {
              id: 1,
              userId: 1,
              products: [
                {
                  id: 1,
                  quantity: 0
                }
              ]
            }
          ]
        }))
      }
    });

    const result = await flow.run();

    expect(result.status).toBe(FlowStatus.FAILED);
    expect(result.error).toBe('Cart product quantity must be positive');
    expect(result.steps.at(-1)).toMatchObject({
      name: authenticatedCartFlowSteps.getUserCarts,
      status: FlowStepStatus.FAILED
    });
  });

  it('calculates flow duration', async () => {
    const flow = createFlow();

    const result = await flow.run();

    expect(result.durationMs).toBeGreaterThan(0);
  });

  it('runs the real flow against DummyJSON', async () => {
    const flow = new AuthenticatedCartFlow();

    const result = await flow.run({ productLimit: 5 });

    assertFlowPassed(result);
    expect(result.summary.authenticatedUserId).toEqual(expect.any(Number));
    expect(result.summary.authenticatedUsername).toEqual(expect.any(String));
    expect(result.summary.productsCount).toBeGreaterThan(0);
    expect(result.summary.cartsCount).toBeGreaterThanOrEqual(0);
    expect(JSON.stringify(result)).not.toContain('accessToken');
    expect(JSON.stringify(result)).not.toContain('refreshToken');
  });

  it('can generate a sanitized JSON report from a flow result', async () => {
    const outputDir = await mkdtemp(path.join(os.tmpdir(), 'apiflow-flow-report-'));
    tempDirs.push(outputDir);
    const flow = createFlow();
    const result = await flow.run();
    const builder = new ReportBuilder();
    const report = builder.buildFromFlow({
      flowResult: result,
      environment: 'test',
      evidence: {
        password: 'should-not-persist',
        accessToken: session.accessToken
      }
    });

    const written = await new ReportWriter({ outputDir }).write(report);
    const content = await readFile(written.filePath, 'utf8');
    const parsed = JSON.parse(content) as {
      flowName: string;
      status: string;
      durationMs: number;
      steps: unknown[];
    };

    expect(parsed.flowName).toBe(AUTHENTICATED_CART_FLOW_NAME);
    expect(parsed.status).toBe(FlowStatus.PASSED);
    expect(parsed.durationMs).toBeGreaterThan(0);
    expect(parsed.steps.length).toBeGreaterThan(0);
    expect(content).not.toContain(session.accessToken);
    expect(content).not.toContain(session.refreshToken);
    expect(content).not.toContain('should-not-persist');
  });
});
