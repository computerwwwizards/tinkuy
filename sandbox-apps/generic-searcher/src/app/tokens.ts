import {
  createAssembler,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import type { Client } from 'openapi-fetch';
import type { ApiPaths } from '../services/api-paths';
import type { ItemAclService } from '../services/item-acl';
import type { ItemDetailAclService } from '../services/item-detail-acl';

const tokenScopeRoot = createAssembler();

export const apiBaseUrlToken = tokenScopeRoot.createToken<string>('ApiBaseUrl');
export const httpClientToken = tokenScopeRoot.createToken<Client<ApiPaths>>('HttpClient');
export const itemServiceToken = tokenScopeRoot.createToken<ItemAclService>('ItemService');
export const itemDetailServiceToken =
  tokenScopeRoot.createToken<ItemDetailAclService>('ItemDetailService');

export function createAppAssembler(): Assembler {
  return tokenScopeRoot.createRequestScope();
}
