import {
  assertCartsResponseIsValid
} from '../assertions/cartAssertions';
import { assertProductsListIsNotEmpty } from '../assertions/productAssertions';
import { assertAuthenticatedUserMatchesLogin } from '../assertions/userAssertions';
import { AuthService } from '../auth/authService';
import { TokenStore } from '../auth/tokenStore';
import { environment, type Environment } from '../config/environment';
import { ApiManager } from '../core/apiManager';
import { CartService } from '../services/cartService';
import { ProductService } from '../services/productService';
import { UserService } from '../services/userService';
import type { AuthSession, LoginCredentials, AuthenticatedUser } from '../types/auth.types';
import type { CartsResponse } from '../types/cart.types';
import {
  FlowStatus,
  FlowStepStatus,
  type AuthenticatedCartFlowInput,
  type AuthenticatedCartFlowResult,
  type AuthenticatedCartFlowSummary,
  type FlowStepResult
} from '../types/flow.types';
import type { ProductsResponse } from '../types/product.types';
import { maskSensitiveData } from '../utils/maskSensitiveData';

export const AUTHENTICATED_CART_FLOW_NAME = 'AuthenticatedCartFlow' as const;

export const authenticatedCartFlowSteps = {
  login: 'Login',
  getAuthenticatedUser: 'Get authenticated user',
  getProducts: 'Get products',
  getUserCarts: 'Get user carts',
  buildSummary: 'Build summary'
} as const;

export interface AuthenticatedCartFlowDependencies {
  readonly authService?: Pick<AuthService, 'login'>;
  readonly userService?: Pick<UserService, 'getAuthenticatedUser'>;
  readonly productService?: Pick<ProductService, 'getProducts'>;
  readonly cartService?: Pick<CartService, 'getUserCarts'>;
  readonly environment?: Environment;
  readonly now?: () => number;
}

interface FlowContext {
  session?: AuthSession;
  currentUser?: AuthenticatedUser;
  productsResponse?: ProductsResponse;
  cartsResponse?: CartsResponse;
  summary: AuthenticatedCartFlowSummary;
}

export class AuthenticatedCartFlow {
  private readonly authService: Pick<AuthService, 'login'>;
  private readonly userService: Pick<UserService, 'getAuthenticatedUser'>;
  private readonly productService: Pick<ProductService, 'getProducts'>;
  private readonly cartService: Pick<CartService, 'getUserCarts'>;
  private readonly environment: Environment;
  private readonly now: () => number;

  constructor(dependencies: AuthenticatedCartFlowDependencies = {}) {
    this.environment = dependencies.environment ?? environment;
    const tokenStore = new TokenStore();
    const apiManager = new ApiManager({
      environment: this.environment,
      tokenStore
    });

    this.authService = dependencies.authService ?? new AuthService({ apiManager, tokenStore });
    this.userService = dependencies.userService ?? new UserService({ apiManager });
    this.productService = dependencies.productService ?? new ProductService({ apiManager });
    this.cartService = dependencies.cartService ?? new CartService({ apiManager });
    this.now = dependencies.now ?? Date.now;
  }

  async run(input: AuthenticatedCartFlowInput = {}): Promise<AuthenticatedCartFlowResult> {
    const flowStartedAtMs = this.now();
    const flowStartedAt = new Date(flowStartedAtMs).toISOString();
    const steps: FlowStepResult[] = [];
    const context: FlowContext = { summary: {} };

    try {
      await this.executeStep(steps, authenticatedCartFlowSteps.login, async () => {
        context.session = await this.authService.login(this.buildCredentials(input));

        if (!context.session.accessToken || !context.session.refreshToken) {
          throw new Error('Login did not return auth tokens');
        }

        return `Authenticated as ${context.session.username}`;
      });

      await this.executeStep(steps, authenticatedCartFlowSteps.getAuthenticatedUser, async () => {
        context.currentUser = await this.userService.getAuthenticatedUser();
        assertAuthenticatedUserMatchesLogin(this.requireSession(context), context.currentUser);

        return `Authenticated user ${context.currentUser.username} loaded`;
      });

      await this.executeStep(steps, authenticatedCartFlowSteps.getProducts, async () => {
        context.productsResponse = await this.productService.getProducts();
        const products = context.productsResponse.products.slice(0, input.productLimit);
        assertProductsListIsNotEmpty(products);
        context.productsResponse = {
          ...context.productsResponse,
          products
        };

        return `${products.length} products available`;
      });

      await this.executeStep(steps, authenticatedCartFlowSteps.getUserCarts, async () => {
        const currentUser = this.requireCurrentUser(context);
        context.cartsResponse = await this.cartService.getUserCarts(currentUser.id);
        assertCartsResponseIsValid(context.cartsResponse);

        return `${context.cartsResponse.carts.length} carts loaded for user ${currentUser.id}`;
      });

      await this.executeStep(steps, authenticatedCartFlowSteps.buildSummary, async () => {
        context.summary = this.buildSummary(context);
        return 'Flow summary built';
      });

      const flowFinishedAtMs = this.now();

      return {
        flowName: AUTHENTICATED_CART_FLOW_NAME,
        status: FlowStatus.PASSED,
        startedAt: flowStartedAt,
        finishedAt: new Date(flowFinishedAtMs).toISOString(),
        durationMs: flowFinishedAtMs - flowStartedAtMs,
        steps,
        summary: context.summary
      };
    } catch (error) {
      const flowFinishedAtMs = this.now();

      return {
        flowName: AUTHENTICATED_CART_FLOW_NAME,
        status: FlowStatus.FAILED,
        startedAt: flowStartedAt,
        finishedAt: new Date(flowFinishedAtMs).toISOString(),
        durationMs: flowFinishedAtMs - flowStartedAtMs,
        steps,
        summary: context.summary,
        error: this.toSafeErrorMessage(error)
      };
    }
  }

  private async executeStep(
    steps: FlowStepResult[],
    name: string,
    action: () => Promise<string | undefined>
  ): Promise<void> {
    const startedAtMs = this.now();
    const startedAt = new Date(startedAtMs).toISOString();

    try {
      const message = await action();
      const finishedAtMs = this.now();

      steps.push({
        name,
        status: FlowStepStatus.PASSED,
        startedAt,
        finishedAt: new Date(finishedAtMs).toISOString(),
        durationMs: finishedAtMs - startedAtMs,
        message
      });
    } catch (error) {
      const finishedAtMs = this.now();

      steps.push({
        name,
        status: FlowStepStatus.FAILED,
        startedAt,
        finishedAt: new Date(finishedAtMs).toISOString(),
        durationMs: finishedAtMs - startedAtMs,
        message: this.toSafeErrorMessage(error)
      });

      throw error;
    }
  }

  private buildCredentials(input: AuthenticatedCartFlowInput): LoginCredentials {
    return {
      username: input.username ?? this.environment.auth.username,
      password: input.password ?? this.environment.auth.password,
      expiresInMins: this.environment.auth.expiresInMins
    };
  }

  private buildSummary(context: FlowContext): AuthenticatedCartFlowSummary {
    const currentUser = this.requireCurrentUser(context);
    const productsResponse = this.requireProductsResponse(context);
    const cartsResponse = this.requireCartsResponse(context);

    return {
      authenticatedUserId: currentUser.id,
      authenticatedUsername: currentUser.username,
      productsCount: productsResponse.products.length,
      cartsCount: cartsResponse.carts.length,
      totalCartProducts: cartsResponse.carts.reduce(
        (total, cart) => total + cart.products.length,
        0
      )
    };
  }

  private requireSession(context: FlowContext): AuthSession {
    if (!context.session) {
      throw new Error('Login session is missing');
    }

    return context.session;
  }

  private requireCurrentUser(context: FlowContext): AuthenticatedUser {
    if (!context.currentUser) {
      throw new Error('Authenticated user is missing');
    }

    return context.currentUser;
  }

  private requireProductsResponse(context: FlowContext): ProductsResponse {
    if (!context.productsResponse) {
      throw new Error('Products response is missing');
    }

    return context.productsResponse;
  }

  private requireCartsResponse(context: FlowContext): CartsResponse {
    if (!context.cartsResponse) {
      throw new Error('Carts response is missing');
    }

    return context.cartsResponse;
  }

  private toSafeErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return String(maskSensitiveData({ message: error.message }).message);
    }

    return 'Unknown flow error';
  }
}
