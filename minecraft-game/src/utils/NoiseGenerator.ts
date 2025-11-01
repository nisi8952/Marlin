import { createNoise2D, createNoise3D } from 'simplex-noise';

export class NoiseGenerator {
  private noise2D: ReturnType<typeof createNoise2D>;
  private noise3D: ReturnType<typeof createNoise3D>;

  constructor(seed: number = Math.random()) {
    const alea = this.createAlea(seed);
    this.noise2D = createNoise2D(alea);
    this.noise3D = createNoise3D(alea);
  }

  // Simple Alea PRNG for seeding
  private createAlea(seed: number) {
    let s0 = 0;
    let s1 = 0;
    let s2 = 0;
    let c = 1;

    const mash = (data: number) => {
      let n = 0xefc8249d;
      data = data.toString();
      for (let i = 0; i < data.length; i++) {
        n += data.charCodeAt(i);
        let h = 0.02519603282416938 * n;
        n = h >>> 0;
        h -= n;
        h *= n;
        n = h >>> 0;
        h -= n;
        n += h * 0x100000000;
      }
      return (n >>> 0) * 2.3283064365386963e-10;
    };

    s0 = mash(seed);
    s1 = mash(seed + 1);
    s2 = mash(seed + 2);
    s0 -= mash(seed + 3);
    if (s0 < 0) s0 += 1;
    s1 -= mash(seed + 4);
    if (s1 < 0) s1 += 1;
    s2 -= mash(seed + 5);
    if (s2 < 0) s2 += 1;

    return () => {
      const t = 2091639 * s0 + c * 2.3283064365386963e-10;
      s0 = s1;
      s1 = s2;
      return (s2 = t - (c = t | 0));
    };
  }

  get2D(x: number, y: number): number {
    return this.noise2D(x, y);
  }

  get3D(x: number, y: number, z: number): number {
    return this.noise3D(x, y, z);
  }

  // Octave noise for more natural terrain
  getOctave2D(
    x: number,
    y: number,
    octaves: number = 4,
    persistence: number = 0.5,
    scale: number = 1
  ): number {
    let total = 0;
    let frequency = scale;
    let amplitude = 1;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      total += this.noise2D(x * frequency, y * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= 2;
    }

    return total / maxValue;
  }

  getOctave3D(
    x: number,
    y: number,
    z: number,
    octaves: number = 4,
    persistence: number = 0.5,
    scale: number = 1
  ): number {
    let total = 0;
    let frequency = scale;
    let amplitude = 1;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      total += this.noise3D(x * frequency, y * frequency, z * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= 2;
    }

    return total / maxValue;
  }
}
