export class TTLCache {
    defaultTtlMs;
    store = new Map();
    constructor(defaultTtlMs) {
        this.defaultTtlMs = defaultTtlMs;
    }
    get(key) {
        const e = this.store.get(key);
        const now = Date.now();
        if (!e)
            return null;
        if (e.expiresAt < now) {
            this.store.delete(key);
            return null;
        }
        return e.value;
    }
    set(key, value, ttlMs) {
        const expiresAt = Date.now() + (ttlMs ?? this.defaultTtlMs);
        this.store.set(key, { value, expiresAt });
    }
}
