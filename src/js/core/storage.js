export function readCollection(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function pushCollection(key, payload) {
  const current = readCollection(key);
  const updated = [
    {
      ...payload,
      createdAt: new Date().toISOString()
    },
    ...current
  ];
  localStorage.setItem(key, JSON.stringify(updated));
  return updated;
}
