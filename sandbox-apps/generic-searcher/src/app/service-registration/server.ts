import {
  pure,
  type Assembler,
} from '@computerwwwizards/dependency-injection/presets';
import { ServerMockItemAclService } from '../../services/item-acl';
import { ServerMockItemDetailAclService } from '../../services/item-detail-acl';
import { itemDetailServiceToken, itemServiceToken } from '../tokens';

export function registerServerFallbackServices(assembler: Assembler): void {
  assembler.registerClass(itemServiceToken, ServerMockItemAclService, pure());
  assembler.registerClass(
    itemDetailServiceToken,
    ServerMockItemDetailAclService,
    pure(),
  );
}
