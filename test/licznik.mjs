// Zastępuje Netlify Blobs na komputerze i w testach: ten sam zapis warunkowy, ale w pamięci.
export function memoryStore() {
  const m = new Map(); let v = 0;
  return {
    async getWithMetadata(k) { const e = m.get(k); return e ? { data: JSON.parse(e.json), etag: e.etag, metadata: {} } : null; },
    async setJSON(k, data, { onlyIfMatch, onlyIfNew } = {}) {
      const e = m.get(k);
      if ((onlyIfNew && e) || (onlyIfMatch && e?.etag !== onlyIfMatch)) return { modified: false };
      const etag = `"${++v}"`;
      m.set(k, { json: JSON.stringify(data), etag });
      return { modified: true, etag };
    },
  };
}
