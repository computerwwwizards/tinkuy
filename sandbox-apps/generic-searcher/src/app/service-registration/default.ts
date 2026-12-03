import {
  singleton,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import type { Client } from 'openapi-fetch';
import type { ApiPaths } from '../../services/api-paths';
import { RestItemAclService } from '../../services/rest-item-acl';
import { RestItemDetailAclService } from '../../services/rest-item-detail-acl';
import {
  httpClientToken,
  itemDetailServiceToken,
  itemServiceToken,
} from '../tokens';
import { registerServerFallbackServices } from './server';

function createRestItemAclService(httpClient: Client<ApiPaths>): RestItemAclService {
  return new RestItemAclService(httpClient);
}

function createRestItemDetailAclService(
  httpClient: Client<ApiPaths>,
): RestItemDetailAclService {
  return new RestItemDetailAclService(httpClient);
}

function registerDefaultServices(assembler: Assembler): void {
  assembler.registerFn(
    itemServiceToken,
    singleton({ inject: [httpClientToken] }),
    createRestItemAclService,
  );
  assembler.registerFn(
    itemDetailServiceToken,
    singleton({ inject: [httpClientToken] }),
    createRestItemDetailAclService,
  );
}

export function registerServiceModule(assembler: Assembler): void {
  if (typeof window === 'undefined') {
    registerServerFallbackServices(assembler);
    return;
  }

  registerDefaultServices(assembler);
}
