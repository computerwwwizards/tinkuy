import { INITIAL_MOCK_ITEMS } from './item-acl';
import { getCategoryPresentation } from './rest-item-utils';

export interface ItemDetailDto {
  id: number;
  name: string;
  formattedNumber: string;
  category: string;
  region: string;
  emoji: string;
  bgClass: string;
  textClass: string;
  description: string;
  traits: string[];
}

export interface ItemDetailAclService {
  getItemById(id: number | string): Promise<ItemDetailDto | null>;
}

interface ItemDetailRecord {
  id: number;
  name: string;
  category: string;
  region: string;
  emoji: string;
  description: string;
  traits: string[];
}

const err = new Error('Bail out to client-side rendering') as Error & {
  digest?: string;
};

err.digest = 'BAILOUT_TO_CLIENT_SIDE_RENDERING';

export class ServerMockItemDetailAclService implements ItemDetailAclService {
  async getItemById(id: number | string): Promise<ItemDetailDto | null> {
    throw err;
  }
}

export const INITIAL_MOCK_ITEM_DETAILS: Record<number, ItemDetailRecord> = {
  1: {
    id: 1,
    name: 'Jarjacha',
    category: 'Andean legend',
    region: 'Andes',
    emoji: '🦙',
    traits: ['Two-headed', 'Night-roaming', 'Mountain legend'],
    description: 'A two-headed llama-like creature born from ancient transgression that terrorizes the Andes mountains at night.',
  },
  4: {
    id: 4,
    name: 'Pishtaco',
    category: 'Andean legend',
    region: 'Andean highlands',
    emoji: '🗡️',
    traits: ['Wanders lonely roads', 'Shape-shifting figure', 'Night legend'],
    description: 'A sinister pale figure that haunts lonely mountain highways, harvesting fat from unwary travelers.',
  },
  7: {
    id: 7,
    name: 'Tunche',
    category: 'Amazonian spirit',
    region: 'Amazon rainforest',
    emoji: '👻',
    traits: ['Whistles in the forest', 'Elusive presence', 'Night spirit'],
    description: 'A mysterious whistle echoing through the Amazonian jungle, guarding the forest and luring travelers.',
  },
  25: {
    id: 25,
    name: 'Muqui',
    category: 'Andean mine spirit',
    region: 'Andean mines',
    emoji: '⛏️',
    traits: ['Mine-dweller', 'Guards mineral veins', 'Mischievous'],
    description: 'A mischievous dwarf goblin inhabiting Andean mines, guarding hidden gold and silver veins.',
  },
  39: {
    id: 39,
    name: 'Chullachaqui',
    category: 'Amazonian guardian',
    region: 'Amazon rainforest',
    emoji: '🌿',
    traits: ['Forest guardian', 'Takes many forms', 'Leaves a mismatched footprint'],
    description: 'A shape-shifting forest guardian said to lead travelers away from danger or deeper into the rainforest.',
  },
  94: {
    id: 94,
    name: 'Supay',
    category: 'Andean deity',
    region: 'Andes',
    emoji: '👹',
    traits: ['Underworld figure', 'Connected to mountain spirits', 'Ambiguous protector'],
    description: 'A powerful figure in Andean tradition associated with the underworld and the spirits of the mountains.',
  },
  133: {
    id: 133,
    name: 'Amaru',
    category: 'Andean serpent',
    region: 'Andes',
    emoji: '🐍',
    traits: ['Serpentine', 'Water symbolism', 'World-bridging presence'],
    description: 'A great serpent of Andean stories, associated with water, renewal, and the connection between worlds.',
  },
  143: {
    id: 143,
    name: 'Ekeko',
    category: 'Andean prosperity figure',
    region: 'Altiplano',
    emoji: '🧧',
    traits: ['Brings abundance', 'Carries miniature gifts', 'Celebrated in the Andes'],
    description: 'A beloved figure of prosperity and abundance, traditionally shown carrying miniature goods and gifts.',
  },
  150: {
    id: 150,
    name: 'Naylamp',
    category: 'Moche mythic founder',
    region: 'Northern Peru',
    emoji: '🦅',
    traits: ['Sea-borne arrival', 'Founder figure', 'Northern coastal tradition'],
    description: 'A legendary founder remembered in northern Peruvian tradition, said to have arrived from across the sea.',
  },
};

export class MockItemDetailAclService implements ItemDetailAclService {
  constructor(
    private detailsRecord: Record<number, ItemDetailRecord> = INITIAL_MOCK_ITEM_DETAILS,
    private delayMs = 200
  ) {}

  async getItemById(id: number | string): Promise<ItemDetailDto | null> {
    const numId = typeof id === 'number' ? id : parseInt(id, 10);

    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }

    const record = this.detailsRecord[numId];
    if (record) {
      return this.toDto(record);
    }

    const base = INITIAL_MOCK_ITEMS.find((item) => item.id === numId);
    if (!base) return null;

    return this.toDto({
      id: base.id,
      name: base.name,
      category: base.category,
      region: base.region,
      emoji: base.emoji,
      description: `${base.name} is a figure from Peruvian folklore associated with ${base.region}.`,
      traits: [],
    });
  }

  private toDto(record: ItemDetailRecord): ItemDetailDto {
    const presentation = getCategoryPresentation(record.category);
    return {
      ...record,
      formattedNumber: `#${record.id.toString().padStart(3, '0')}`,
      bgClass: presentation.bgClass,
      textClass: presentation.textClass,
    };
  }
}
