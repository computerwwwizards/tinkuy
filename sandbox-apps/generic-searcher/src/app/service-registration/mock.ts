import {
  singleton,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import { MockItemAclService } from '../../services/item-acl';
import { MockItemDetailAclService } from '../../services/item-detail-acl';
import {
  itemDetailServiceToken,
  itemServiceToken,
} from '../tokens';
import { registerServerFallbackServices } from './server';

function createMockItemAclService(): MockItemAclService {
  return new MockItemAclService();
}

function createMockItemDetailAclService(): MockItemDetailAclService {
  return new MockItemDetailAclService();
}

function registerMockServices(assembler: Assembler): void {
  assembler.registerFn(itemServiceToken, singleton(), createMockItemAclService);
  assembler.registerFn(
    itemDetailServiceToken,
    singleton(),
    createMockItemDetailAclService,
  );
}

export function registerServiceModule(assembler: Assembler): void {
  if (typeof window === 'undefined') {
    registerServerFallbackServices(assembler);
    return;
  }

  registerMockServices(assembler);
}
