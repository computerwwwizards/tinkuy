import {
  singleton,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import { ServerMockItemAclService } from '../../services/item-acl';
import { ServerMockItemDetailAclService } from '../../services/item-detail-acl';
import { itemDetailServiceToken, itemServiceToken } from '../tokens';

function createServerMockItemAclService(): ServerMockItemAclService {
  return new ServerMockItemAclService();
}

function createServerMockItemDetailAclService(): ServerMockItemDetailAclService {
  return new ServerMockItemDetailAclService();
}

export function registerServerFallbackServices(assembler: Assembler): void {
  assembler.registerFn(itemServiceToken, singleton(), createServerMockItemAclService);
  assembler.registerFn(
    itemDetailServiceToken,
    singleton(),
    createServerMockItemDetailAclService,
  );
}
