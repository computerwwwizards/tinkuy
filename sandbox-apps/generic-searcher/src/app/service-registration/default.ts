import {
  singleton,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import type { AppServiceTokens, RegistrationModule } from '../ioc-types';
import { RestItemAclService } from '../../services/rest-item-acl';
import { RestItemDetailAclService } from '../../services/rest-item-detail-acl';
import { registerServerFallbackServices } from './server';

export function registerServiceModule(tokens: AppServiceTokens): RegistrationModule {
  if (typeof window === 'undefined') {
    return registerServerFallbackServices(tokens);
  }

  return (assembler: Assembler) => {
    assembler.registerFn(
      tokens.itemService,
      singleton({ inject: [tokens.httpClient] }),
      (httpClient) => new RestItemAclService(httpClient),
    );
    assembler.registerFn(
      tokens.itemDetailService,
      singleton({ inject: [tokens.httpClient] }),
      (httpClient) => new RestItemDetailAclService(httpClient),
    );
  };
}
