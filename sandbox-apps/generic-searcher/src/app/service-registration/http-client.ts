import {
  singleton,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import createClient from 'openapi-fetch';
import type { ApiPaths } from '../../services/api-paths';
import { apiBaseUrlToken, httpClientToken } from '../tokens';

function createOpenApiClient(baseUrl: string) {
  return createClient<ApiPaths>({ baseUrl });
}

export function registerHttpClientModule(assembler: Assembler): void {
  assembler.registerFn(
    httpClientToken,
    singleton({ inject: [apiBaseUrlToken] }),
    createOpenApiClient,
  );
}
