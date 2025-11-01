import * as THREE from 'three';
import { World } from '../world/World';
import { BlockType } from '../world/BlockType';

export class Player {
  public camera: THREE.PerspectiveCamera;
  public velocity: THREE.Vector3 = new THREE.Vector3();
  public position: THREE.Vector3;
  private world: World;

  private keys: { [key: string]: boolean } = {};
  private moveSpeed = 5;
  private jumpSpeed = 10;
  private gravity = 25;
  private isGrounded = false;
  private isSneaking = false;

  // Mouse look
  private euler = new THREE.Euler(0, 0, 0, 'YXZ');
  private PI_2 = Math.PI / 2;

  // Raycasting for block interaction
  private raycaster = new THREE.Raycaster();
  public selectedBlockType: BlockType = BlockType.DIRT;

  constructor(world: World, scene: THREE.Scene) {
    this.world = world;

    // Create camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );

    // Start position
    this.position = new THREE.Vector3(0, 70, 0);
    this.camera.position.copy(this.position);

    this.setupControls();
  }

  private setupControls(): void {
    // Keyboard events
    document.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      // Block selection
      if (e.code >= 'Digit1' && e.code <= 'Digit9') {
        const blockTypes = [
          BlockType.DIRT,
          BlockType.GRASS,
          BlockType.STONE,
          BlockType.WOOD,
          BlockType.LEAVES,
          BlockType.SAND,
          BlockType.COAL_ORE,
          BlockType.IRON_ORE,
          BlockType.DIAMOND_ORE,
        ];
        const index = parseInt(e.code.replace('Digit', '')) - 1;
        if (index < blockTypes.length) {
          this.selectedBlockType = blockTypes[index];
        }
      }
    });

    document.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Mouse events
    document.addEventListener('click', () => {
      if (document.pointerLockElement !== document.body) {
        document.body.requestPointerLock();
      }
    });

    document.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === document.body) {
        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y -= e.movementX * 0.002;
        this.euler.x -= e.movementY * 0.002;
        this.euler.x = Math.max(-this.PI_2, Math.min(this.PI_2, this.euler.x));
        this.camera.quaternion.setFromEuler(this.euler);
      }
    });

    // Mouse buttons for block interaction
    document.addEventListener('mousedown', (e) => {
      if (document.pointerLockElement !== document.body) return;

      if (e.button === 0) {
        // Left click - break block
        this.breakBlock();
      } else if (e.button === 2) {
        // Right click - place block
        this.placeBlock();
      }
    });

    document.addEventListener('contextmenu', (e) => e.preventDefault());

    // Escape to release pointer lock
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Escape') {
        document.exitPointerLock();
      }
    });
  }

  private checkCollision(pos: THREE.Vector3, radius: number = 0.3, height: number = 1.8): boolean {
    // Check collision with blocks
    const minX = Math.floor(pos.x - radius);
    const maxX = Math.floor(pos.x + radius);
    const minY = Math.floor(pos.y);
    const maxY = Math.floor(pos.y + height);
    const minZ = Math.floor(pos.z - radius);
    const maxZ = Math.floor(pos.z + radius);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const block = this.world.getBlock(x, y, z);
          if (block !== BlockType.AIR && block !== BlockType.WATER) {
            return true;
          }
        }
      }
    }
    return false;
  }

  update(deltaTime: number): void {
    this.isSneaking = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
    const speed = this.isSneaking ? this.moveSpeed * 0.5 : this.moveSpeed;

    // Movement direction
    const direction = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();

    this.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    if (this.keys['KeyW']) direction.add(forward);
    if (this.keys['KeyS']) direction.sub(forward);
    if (this.keys['KeyD']) direction.add(right);
    if (this.keys['KeyA']) direction.sub(right);

    if (direction.length() > 0) {
      direction.normalize();
      this.velocity.x = direction.x * speed;
      this.velocity.z = direction.z * speed;
    } else {
      this.velocity.x *= 0.9;
      this.velocity.z *= 0.9;
    }

    // Jump
    if ((this.keys['Space'] || this.keys['KeyW']) && this.isGrounded) {
      this.velocity.y = this.jumpSpeed;
      this.isGrounded = false;
    }

    // Apply gravity
    this.velocity.y -= this.gravity * deltaTime;

    // Apply velocity
    const newPos = this.position.clone();
    newPos.x += this.velocity.x * deltaTime;
    newPos.y += this.velocity.y * deltaTime;
    newPos.z += this.velocity.z * deltaTime;

    // Collision detection
    const testPosX = this.position.clone();
    testPosX.x = newPos.x;
    if (!this.checkCollision(testPosX)) {
      this.position.x = newPos.x;
    } else {
      this.velocity.x = 0;
    }

    const testPosZ = this.position.clone();
    testPosZ.z = newPos.z;
    if (!this.checkCollision(testPosZ)) {
      this.position.z = newPos.z;
    } else {
      this.velocity.z = 0;
    }

    const testPosY = this.position.clone();
    testPosY.y = newPos.y;
    if (!this.checkCollision(testPosY)) {
      this.position.y = newPos.y;
      this.isGrounded = false;
    } else {
      if (this.velocity.y < 0) {
        this.isGrounded = true;
      }
      this.velocity.y = 0;
    }

    // Don't fall through the world
    if (this.position.y < 0) {
      this.position.y = 70;
      this.velocity.y = 0;
    }

    this.camera.position.copy(this.position);
  }

  private breakBlock(): void {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

    // Check blocks in range
    const reach = 5;
    for (let i = 0; i < reach * 10; i++) {
      const point = this.raycaster.ray.origin
        .clone()
        .add(this.raycaster.ray.direction.clone().multiplyScalar(i * 0.1));

      const x = Math.floor(point.x);
      const y = Math.floor(point.y);
      const z = Math.floor(point.z);

      const block = this.world.getBlock(x, y, z);
      if (block !== BlockType.AIR && block !== BlockType.BEDROCK) {
        this.world.setBlock(x, y, z, BlockType.AIR);

        // Mark neighboring chunks as dirty
        const chunkX = Math.floor(x / 16);
        const chunkZ = Math.floor(z / 16);
        for (let dx = -1; dx <= 1; dx++) {
          for (let dz = -1; dz <= 1; dz++) {
            const chunk = this.world.getChunk(chunkX + dx, chunkZ + dz);
            if (chunk) {
              chunk.setBlock(0, 0, 0, chunk.getBlock(0, 0, 0)); // Trigger dirty flag
            }
          }
        }
        break;
      }
    }
  }

  private placeBlock(): void {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

    const reach = 5;
    let lastAir = null;

    for (let i = 0; i < reach * 10; i++) {
      const point = this.raycaster.ray.origin
        .clone()
        .add(this.raycaster.ray.direction.clone().multiplyScalar(i * 0.1));

      const x = Math.floor(point.x);
      const y = Math.floor(point.y);
      const z = Math.floor(point.z);

      const block = this.world.getBlock(x, y, z);

      if (block === BlockType.AIR) {
        lastAir = { x, y, z };
      } else {
        // Place block at last air position
        if (lastAir) {
          // Don't place block where player is standing
          const playerBlock = {
            x: Math.floor(this.position.x),
            y: Math.floor(this.position.y),
            z: Math.floor(this.position.z),
          };

          if (
            lastAir.x !== playerBlock.x ||
            (lastAir.y !== playerBlock.y && lastAir.y !== playerBlock.y + 1) ||
            lastAir.z !== playerBlock.z
          ) {
            this.world.setBlock(lastAir.x, lastAir.y, lastAir.z, this.selectedBlockType);

            // Mark neighboring chunks as dirty
            const chunkX = Math.floor(lastAir.x / 16);
            const chunkZ = Math.floor(lastAir.z / 16);
            for (let dx = -1; dx <= 1; dx++) {
              for (let dz = -1; dz <= 1; dz++) {
                const chunk = this.world.getChunk(chunkX + dx, chunkZ + dz);
                if (chunk) {
                  chunk.setBlock(0, 0, 0, chunk.getBlock(0, 0, 0));
                }
              }
            }
          }
        }
        break;
      }
    }
  }

  getPosition(): THREE.Vector3 {
    return this.position.clone();
  }
}
