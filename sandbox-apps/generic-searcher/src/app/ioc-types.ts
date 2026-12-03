import type { Token } from '@computerwwwizards/dependency-injection';
import type { Assembler } from '@computerwwwizards/dependency-injection/presets';
import type { Client } from 'openapi-fetch';
import type { ApiPaths } from '../services/api-paths';
import type { ItemAclService } from '../services/item-acl';
import type { ItemDetailAclService } from '../services/item-detail-acl';

export interface AppServiceTokens {
  httpClient: Token<Client<ApiPaths>>;
  itemService: Token<ItemAclService>;
  itemDetailService: Token<ItemDetailAclService>;
}

export type RegistrationModule = (assembler: Assembler) => void;
