import {
  scoped,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import { RestItemAclService } from '../../services/rest-item-acl';
import { RestItemDetailAclService } from '../../services/rest-item-detail-acl';
import {
  httpClientToken,
  itemDetailServiceToken,
  itemServiceToken,
} from '../tokens';
import { registerServerFallbackServices } from './server';

export function registerDefaultServices(assembler: Assembler): void {
  assembler.registerClass(
    itemServiceToken,
    RestItemAclService,
    scoped({ inject: [httpClientToken] }),
  );
  assembler.registerClass(
    itemDetailServiceToken,
    RestItemDetailAclService,
    scoped({ inject: [httpClientToken] }),
  );
}

export function registerServiceModule(assembler: Assembler): void {
  if (typeof window === 'undefined') {
    registerServerFallbackServices(assembler);
    return;
  }

  registerDefaultServices(assembler);
}
