import * as THREE from 'three';
import { BlockType, BLOCK_DATA } from './BlockType';

export const CHUNK_SIZE = 16;
export const CHUNK_HEIGHT = 128;

export class Chunk {
  public mesh: THREE.Mesh | null = null;
  private blocks: Uint8Array;
  public readonly chunkX: number;
  public readonly chunkZ: number;
  private dirty: boolean = true;

  constructor(chunkX: number, chunkZ: number) {
    this.chunkX = chunkX;
    this.chunkZ = chunkZ;
    this.blocks = new Uint8Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
  }

  getBlock(x: number, y: number, z: number): BlockType {
    if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE) {
      return BlockType.AIR;
    }
    const index = x + y * CHUNK_SIZE + z * CHUNK_SIZE * CHUNK_HEIGHT;
    return this.blocks[index];
  }

  setBlock(x: number, y: number, z: number, type: BlockType): void {
    if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE) {
      return;
    }
    const index = x + y * CHUNK_SIZE + z * CHUNK_SIZE * CHUNK_HEIGHT;
    this.blocks[index] = type;
    this.dirty = true;
  }

  isDirty(): boolean {
    return this.dirty;
  }

  generateMesh(getNeighborBlock: (x: number, y: number, z: number) => BlockType): THREE.Mesh {
    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [];
    const normals: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    let vertexCount = 0;

    for (let x = 0; x < CHUNK_SIZE; x++) {
      for (let y = 0; y < CHUNK_HEIGHT; y++) {
        for (let z = 0; z < CHUNK_SIZE; z++) {
          const blockType = this.getBlock(x, y, z);
          if (blockType === BlockType.AIR) continue;

          const blockData = BLOCK_DATA[blockType];
          const worldX = this.chunkX * CHUNK_SIZE + x;
          const worldZ = this.chunkZ * CHUNK_SIZE + z;

          // Check each face
          const faces = [
            { dir: [0, 1, 0], corners: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], colorKey: 'top' }, // Top
            { dir: [0, -1, 0], corners: [[0, 0, 1], [1, 0, 1], [1, 0, 0], [0, 0, 0]], colorKey: 'bottom' }, // Bottom
            { dir: [1, 0, 0], corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], colorKey: 'side' }, // Right
            { dir: [-1, 0, 0], corners: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], colorKey: 'side' }, // Left
            { dir: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], colorKey: 'side' }, // Front
            { dir: [0, 0, -1], corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], colorKey: 'side' }, // Back
          ];

          for (const face of faces) {
            const [dx, dy, dz] = face.dir;
            const neighbor = getNeighborBlock(worldX + dx, y + dy, worldZ + dz);

            // Don't render face if neighbor is solid
            if (neighbor !== BlockType.AIR && !BLOCK_DATA[neighbor].transparent) {
              continue;
            }

            const colorKey = face.colorKey as 'top' | 'bottom' | 'side';
            const colorValue = blockData.colors[colorKey] || blockData.colors.side || 0x888888;
            const color = new THREE.Color(colorValue);

            // Add ambient occlusion effect
            const ao = 0.8 + Math.random() * 0.2;
            color.multiplyScalar(ao);

            for (const corner of face.corners) {
              positions.push(x + corner[0], y + corner[1], z + corner[2]);
              normals.push(dx, dy, dz);
              colors.push(color.r, color.g, color.b);
            }

            indices.push(
              vertexCount, vertexCount + 1, vertexCount + 2,
              vertexCount, vertexCount + 2, vertexCount + 3
            );
            vertexCount += 4;
          }
        }
      }
    }

    if (positions.length === 0) {
      // Empty chunk
      const material = new THREE.MeshLambertMaterial();
      this.mesh = new THREE.Mesh(geometry, material);
      this.mesh.position.set(this.chunkX * CHUNK_SIZE, 0, this.chunkZ * CHUNK_SIZE);
      this.dirty = false;
      return this.mesh;
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const material = new THREE.MeshLambertMaterial({
      vertexColors: true,
      flatShading: false,
    });

    if (this.mesh) {
      this.mesh.geometry.dispose();
      (this.mesh.material as THREE.Material).dispose();
      this.mesh.geometry = geometry;
      this.mesh.material = material;
    } else {
      this.mesh = new THREE.Mesh(geometry, material);
      this.mesh.position.set(this.chunkX * CHUNK_SIZE, 0, this.chunkZ * CHUNK_SIZE);
    }

    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.dirty = false;

    return this.mesh;
  }

  dispose(): void {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      (this.mesh.material as THREE.Material).dispose();
    }
  }
}
