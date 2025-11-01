import * as THREE from 'three';
import { Chunk, CHUNK_SIZE, CHUNK_HEIGHT } from './Chunk';
import { BlockType } from './BlockType';
import { NoiseGenerator } from '../utils/NoiseGenerator';

export class World {
  private chunks: Map<string, Chunk> = new Map();
  private scene: THREE.Scene;
  private noise: NoiseGenerator;
  private renderDistance: number = 8;

  constructor(scene: THREE.Scene, seed: number = 12345) {
    this.scene = scene;
    this.noise = new NoiseGenerator(seed);
  }

  private getChunkKey(chunkX: number, chunkZ: number): string {
    return `${chunkX},${chunkZ}`;
  }

  getChunk(chunkX: number, chunkZ: number): Chunk | undefined {
    return this.chunks.get(this.getChunkKey(chunkX, chunkZ));
  }

  getOrCreateChunk(chunkX: number, chunkZ: number): Chunk {
    const key = this.getChunkKey(chunkX, chunkZ);
    let chunk = this.chunks.get(key);

    if (!chunk) {
      chunk = new Chunk(chunkX, chunkZ);
      this.generateChunkTerrain(chunk);
      this.chunks.set(key, chunk);
    }

    return chunk;
  }

  private generateChunkTerrain(chunk: Chunk): void {
    const baseX = chunk.chunkX * CHUNK_SIZE;
    const baseZ = chunk.chunkZ * CHUNK_SIZE;

    for (let x = 0; x < CHUNK_SIZE; x++) {
      for (let z = 0; z < CHUNK_SIZE; z++) {
        const worldX = baseX + x;
        const worldZ = baseZ + z;

        // Multi-octave noise for realistic terrain
        const continentalness = this.noise.getOctave2D(worldX * 0.001, worldZ * 0.001, 4, 0.5);
        const erosion = this.noise.getOctave2D(worldX * 0.003, worldZ * 0.003, 3, 0.5);
        const peaksAndValleys = this.noise.getOctave2D(worldX * 0.005, worldZ * 0.005, 4, 0.6);

        // Combine noise for height
        let height = 32 + continentalness * 30 + erosion * 20 + peaksAndValleys * 15;
        height = Math.floor(Math.max(1, Math.min(CHUNK_HEIGHT - 10, height)));

        // Generate terrain layers
        for (let y = 0; y <= height; y++) {
          let blockType = BlockType.STONE;

          if (y === 0) {
            blockType = BlockType.BEDROCK;
          } else if (y === height) {
            if (height < 30) {
              blockType = BlockType.SAND;
            } else if (height > 60) {
              blockType = BlockType.STONE;
            } else {
              blockType = BlockType.GRASS;
            }
          } else if (y > height - 4) {
            if (height < 30) {
              blockType = BlockType.SAND;
            } else if (height > 60) {
              blockType = BlockType.STONE;
            } else {
              blockType = BlockType.DIRT;
            }
          } else {
            // Add ores
            const oreNoise = this.noise.get3D(worldX * 0.1, y * 0.1, worldZ * 0.1);
            if (y < 15 && oreNoise > 0.85) {
              blockType = BlockType.DIAMOND_ORE;
            } else if (y < 30 && oreNoise > 0.8) {
              blockType = BlockType.GOLD_ORE;
            } else if (y < 60 && oreNoise > 0.75) {
              blockType = BlockType.IRON_ORE;
            } else if (oreNoise > 0.7) {
              blockType = BlockType.COAL_ORE;
            } else {
              blockType = BlockType.STONE;
            }
          }

          chunk.setBlock(x, y, z, blockType);
        }

        // Add trees
        if (height > 30 && height < 60) {
          const treeNoise = this.noise.get2D(worldX * 0.1, worldZ * 0.1);
          if (treeNoise > 0.7 && x > 2 && x < CHUNK_SIZE - 2 && z > 2 && z < CHUNK_SIZE - 2) {
            this.generateTree(chunk, x, height + 1, z);
          }
        }

        // Add water
        if (height < 28) {
          for (let y = height + 1; y <= 28; y++) {
            chunk.setBlock(x, y, z, BlockType.WATER);
          }
        }
      }
    }
  }

  private generateTree(chunk: Chunk, x: number, y: number, z: number): void {
    const trunkHeight = 4 + Math.floor(Math.random() * 2);

    // Trunk
    for (let i = 0; i < trunkHeight; i++) {
      chunk.setBlock(x, y + i, z, BlockType.WOOD);
    }

    // Leaves
    const leafY = y + trunkHeight;
    for (let lx = -2; lx <= 2; lx++) {
      for (let lz = -2; lz <= 2; lz++) {
        for (let ly = 0; ly < 3; ly++) {
          if (lx === 0 && lz === 0 && ly < 2) continue;
          const dist = Math.abs(lx) + Math.abs(lz);
          if (dist <= 2 + (ly === 0 ? 0 : -1)) {
            const leavesX = x + lx;
            const leavesZ = z + lz;
            if (leavesX >= 0 && leavesX < CHUNK_SIZE && leavesZ >= 0 && leavesZ < CHUNK_SIZE) {
              chunk.setBlock(leavesX, leafY + ly, leavesZ, BlockType.LEAVES);
            }
          }
        }
      }
    }
  }

  getBlock(x: number, y: number, z: number): BlockType {
    const chunkX = Math.floor(x / CHUNK_SIZE);
    const chunkZ = Math.floor(z / CHUNK_SIZE);
    const chunk = this.getChunk(chunkX, chunkZ);

    if (!chunk) return BlockType.AIR;

    const localX = x - chunkX * CHUNK_SIZE;
    const localZ = z - chunkZ * CHUNK_SIZE;

    return chunk.getBlock(localX, y, localZ);
  }

  setBlock(x: number, y: number, z: number, type: BlockType): void {
    const chunkX = Math.floor(x / CHUNK_SIZE);
    const chunkZ = Math.floor(z / CHUNK_SIZE);
    const chunk = this.getOrCreateChunk(chunkX, chunkZ);

    const localX = x - chunkX * CHUNK_SIZE;
    const localZ = z - chunkZ * CHUNK_SIZE;

    chunk.setBlock(localX, y, localZ, type);
  }

  updateChunks(playerX: number, playerZ: number): void {
    const playerChunkX = Math.floor(playerX / CHUNK_SIZE);
    const playerChunkZ = Math.floor(playerZ / CHUNK_SIZE);

    // Generate chunks around player
    for (let x = -this.renderDistance; x <= this.renderDistance; x++) {
      for (let z = -this.renderDistance; z <= this.renderDistance; z++) {
        const chunkX = playerChunkX + x;
        const chunkZ = playerChunkZ + z;
        const chunk = this.getOrCreateChunk(chunkX, chunkZ);

        if (chunk.isDirty() || !chunk.mesh) {
          const mesh = chunk.generateMesh((wx, wy, wz) => this.getBlock(wx, wy, wz));

          if (!mesh.parent) {
            this.scene.add(mesh);
          }
        }
      }
    }

    // Remove far chunks
    for (const [key, chunk] of this.chunks.entries()) {
      const [cx, cz] = key.split(',').map(Number);
      const dx = cx - playerChunkX;
      const dz = cz - playerChunkZ;

      if (Math.abs(dx) > this.renderDistance + 2 || Math.abs(dz) > this.renderDistance + 2) {
        if (chunk.mesh) {
          this.scene.remove(chunk.mesh);
        }
        chunk.dispose();
        this.chunks.delete(key);
      }
    }
  }

  getChunkCount(): number {
    return this.chunks.size;
  }
}
