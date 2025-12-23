export class Cache<T> {
  kv: Deno.Kv;

  constructor(
    kv: Deno.Kv,
  ) {
    this.kv = kv;
  }

  async get(key: Deno.KvKey): Promise<T | null> {
    try {
      const cache = await this.kv.get<T>(key);
      return cache.value;
    } catch (error) {
      console.error(`Error fetching cache: ${error}`);
      return null;
    }
  }

  async set(
    key: Deno.KvKey,
    items: T,
    expireIn: number = 300_000,
  ): Promise<void> {
    await this.kv.set(key, items, { expireIn });
  }
}
