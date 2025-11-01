export enum BlockType {
  AIR = 0,
  GRASS = 1,
  DIRT = 2,
  STONE = 3,
  WOOD = 4,
  LEAVES = 5,
  SAND = 6,
  WATER = 7,
  BEDROCK = 8,
  COAL_ORE = 9,
  IRON_ORE = 10,
  GOLD_ORE = 11,
  DIAMOND_ORE = 12,
}

export interface BlockData {
  type: BlockType;
  name: string;
  colors: {
    top?: number;
    bottom?: number;
    side?: number;
  };
  transparent?: boolean;
  liquid?: boolean;
}

export const BLOCK_DATA: Record<BlockType, BlockData> = {
  [BlockType.AIR]: {
    type: BlockType.AIR,
    name: 'Air',
    colors: {},
    transparent: true,
  },
  [BlockType.GRASS]: {
    type: BlockType.GRASS,
    name: 'Grass',
    colors: {
      top: 0x5C8A3B,
      bottom: 0x7C5C3E,
      side: 0x6B8A3E,
    },
  },
  [BlockType.DIRT]: {
    type: BlockType.DIRT,
    name: 'Dirt',
    colors: {
      top: 0x7C5C3E,
      bottom: 0x7C5C3E,
      side: 0x7C5C3E,
    },
  },
  [BlockType.STONE]: {
    type: BlockType.STONE,
    name: 'Stone',
    colors: {
      top: 0x7C7C7C,
      bottom: 0x7C7C7C,
      side: 0x7C7C7C,
    },
  },
  [BlockType.WOOD]: {
    type: BlockType.WOOD,
    name: 'Wood',
    colors: {
      top: 0x9E7B4F,
      bottom: 0x9E7B4F,
      side: 0x8B6844,
    },
  },
  [BlockType.LEAVES]: {
    type: BlockType.LEAVES,
    name: 'Leaves',
    colors: {
      top: 0x2D5A1E,
      bottom: 0x2D5A1E,
      side: 0x2D5A1E,
    },
    transparent: true,
  },
  [BlockType.SAND]: {
    type: BlockType.SAND,
    name: 'Sand',
    colors: {
      top: 0xE0D0A0,
      bottom: 0xE0D0A0,
      side: 0xE0D0A0,
    },
  },
  [BlockType.WATER]: {
    type: BlockType.WATER,
    name: 'Water',
    colors: {
      top: 0x1E90FF,
      bottom: 0x1E90FF,
      side: 0x1E90FF,
    },
    transparent: true,
    liquid: true,
  },
  [BlockType.BEDROCK]: {
    type: BlockType.BEDROCK,
    name: 'Bedrock',
    colors: {
      top: 0x3C3C3C,
      bottom: 0x3C3C3C,
      side: 0x3C3C3C,
    },
  },
  [BlockType.COAL_ORE]: {
    type: BlockType.COAL_ORE,
    name: 'Coal Ore',
    colors: {
      top: 0x434343,
      bottom: 0x434343,
      side: 0x434343,
    },
  },
  [BlockType.IRON_ORE]: {
    type: BlockType.IRON_ORE,
    name: 'Iron Ore',
    colors: {
      top: 0xD8AF93,
      bottom: 0xD8AF93,
      side: 0xD8AF93,
    },
  },
  [BlockType.GOLD_ORE]: {
    type: BlockType.GOLD_ORE,
    name: 'Gold Ore',
    colors: {
      top: 0xFCEE4B,
      bottom: 0xFCEE4B,
      side: 0xFCEE4B,
    },
  },
  [BlockType.DIAMOND_ORE]: {
    type: BlockType.DIAMOND_ORE,
    name: 'Diamond Ore',
    colors: {
      top: 0x5DCDC2,
      bottom: 0x5DCDC2,
      side: 0x5DCDC2,
    },
  },
};
