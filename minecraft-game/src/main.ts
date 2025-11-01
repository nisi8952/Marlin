import * as THREE from 'three';
import { World } from './world/World';
import { Player } from './entities/Player';
import { BLOCK_DATA } from './world/BlockType';

class Game {
  private scene!: THREE.Scene;
  private renderer!: THREE.WebGLRenderer;
  private world!: World;
  private player!: Player;
  private clock: THREE.Clock;
  private stats = {
    fps: 0,
    frameCount: 0,
    lastTime: performance.now(),
  };

  constructor() {
    this.clock = new THREE.Clock();
    this.init();
    this.animate();
  }

  private init(): void {
    // Create scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
    this.scene.fog = new THREE.Fog(0x87CEEB, 50, 200);

    // Create renderer with modern settings
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(this.renderer.domElement);

    // Add modern lighting
    this.setupLighting();

    // Create world
    this.world = new World(this.scene);

    // Create player
    this.player = new Player(this.world, this.scene);

    // Handle window resize
    window.addEventListener('resize', () => this.onWindowResize());

    // Update UI
    this.updateUI();

    // Show instructions
    document.addEventListener('pointerlockchange', () => {
      const instructions = document.getElementById('instructions');
      if (instructions) {
        instructions.classList.toggle('hidden', document.pointerLockElement === document.body);
      }
    });
  }

  private setupLighting(): void {
    // Ambient light for base illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    // Directional light (sun) with modern shadow settings
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;

    // Modern shadow map settings
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    directionalLight.shadow.bias = -0.0001;

    this.scene.add(directionalLight);

    // Add hemisphere light for sky/ground lighting
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x6B8E23, 0.3);
    this.scene.add(hemisphereLight);

    // Add atmospheric perspective with fog
    this.scene.fog = new THREE.FogExp2(0x87CEEB, 0.008);
  }

  private animate(): void {
    requestAnimationFrame(() => this.animate());

    const deltaTime = Math.min(this.clock.getDelta(), 0.1); // Cap delta time

    // Update player
    this.player.update(deltaTime);

    // Update world chunks
    const playerPos = this.player.getPosition();
    this.world.updateChunks(playerPos.x, playerPos.z);

    // Render
    this.renderer.render(this.scene, this.player.camera);

    // Update stats
    this.updateStats();
  }

  private updateStats(): void {
    this.stats.frameCount++;
    const currentTime = performance.now();
    const elapsed = currentTime - this.stats.lastTime;

    if (elapsed >= 1000) {
      this.stats.fps = Math.round((this.stats.frameCount * 1000) / elapsed);
      this.stats.frameCount = 0;
      this.stats.lastTime = currentTime;
      this.updateUI();
    }
  }

  private updateUI(): void {
    const fpsElement = document.getElementById('fps');
    const posElement = document.getElementById('position');
    const chunksElement = document.getElementById('chunks');

    if (fpsElement) {
      fpsElement.textContent = this.stats.fps.toString();
    }

    if (posElement && this.player) {
      const pos = this.player.getPosition();
      posElement.textContent = `${Math.floor(pos.x)}, ${Math.floor(pos.y)}, ${Math.floor(pos.z)}`;
    }

    if (chunksElement && this.world) {
      chunksElement.textContent = this.world.getChunkCount().toString();
    }
  }

  private onWindowResize(): void {
    this.player.camera.aspect = window.innerWidth / window.innerHeight;
    this.player.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

// Start the game
new Game();

console.log('🎮 Modern Minecraft loaded!');
console.log('📦 Block types available:', Object.keys(BLOCK_DATA).length);
