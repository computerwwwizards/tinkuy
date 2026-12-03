import {
  singleton,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import type { AppServiceTokens, RegistrationModule } from '../ioc-types';
import { MockItemAclService } from '../../services/item-acl';
import { MockItemDetailAclService } from '../../services/item-detail-acl';
import { registerServerFallbackServices } from './server';

export function registerServiceModule(tokens: AppServiceTokens): RegistrationModule {
  if (typeof window === 'undefined') {
    return registerServerFallbackServices(tokens);
  }

  return (assembler: Assembler) => {
    assembler.registerFn(tokens.itemService, singleton(), () => new MockItemAclService());
    assembler.registerFn(
      tokens.itemDetailService,
      singleton(),
      () => new MockItemDetailAclService(),
    );
  };
}
