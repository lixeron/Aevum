// Deterministic seeded RNG (mulberry32). Same seed => same life.
export class Rng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(minInclusive: number, maxInclusive: number): number {
    return minInclusive + Math.floor(this.next() * (maxInclusive - minInclusive + 1));
  }

  chance(p: number): boolean {
    return this.next() < p;
  }

  pick<T>(arr: T[]): T {
    return arr[this.int(0, arr.length - 1)];
  }

  // Weighted pick; weight defaults to 1.
  pickWeighted<T>(arr: T[], weightOf: (item: T) => number): T {
    const total = arr.reduce((s, i) => s + weightOf(i), 0);
    let roll = this.next() * total;
    for (const item of arr) {
      roll -= weightOf(item);
      if (roll <= 0) return item;
    }
    return arr[arr.length - 1];
  }
}
