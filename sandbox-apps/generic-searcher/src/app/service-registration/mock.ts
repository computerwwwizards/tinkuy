import {
  scoped,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import { MockItemAclService } from '../../services/item-acl';
import { MockItemDetailAclService } from '../../services/item-detail-acl';
import {
  itemDetailServiceToken,
  itemServiceToken,
} from '../tokens';
import { registerServerFallbackServices } from './server';

export function registerMockServices(assembler: Assembler): void {
  assembler.registerClass(itemServiceToken, MockItemAclService, scoped());
  assembler.registerClass(
    itemDetailServiceToken,
    MockItemDetailAclService,
    scoped(),
  );
}

export function registerServiceModule(assembler: Assembler): void {
  if (typeof window === 'undefined') {
    registerServerFallbackServices(assembler);
    return;
  }

  registerMockServices(assembler);
}
