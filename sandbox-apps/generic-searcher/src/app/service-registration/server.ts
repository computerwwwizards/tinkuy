import {
  singleton,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import type { AppServiceTokens, RegistrationModule } from '../ioc-types';
import { ServerMockItemAclService } from '../../services/item-acl';
import { ServerMockItemDetailAclService } from '../../services/item-detail-acl';

export function registerServerFallbackServices(
  tokens: AppServiceTokens,
): RegistrationModule {
  return (assembler: Assembler) => {
    assembler.registerFn(
      tokens.itemService,
      singleton(),
      () => new ServerMockItemAclService(),
    );
    assembler.registerFn(
      tokens.itemDetailService,
      singleton(),
      () => new ServerMockItemDetailAclService(),
    );
  };
}
