const memoryStorage = {
  local: new Map(),
  session: new Map(),
};

function withStorage(area, operation) {
  try {
    return operation(window[`${area}Storage`]);
  } catch (error) {
    if (error?.name !== "SecurityError") throw error;

    const values = memoryStorage[area];
    return operation({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: (key) => values.delete(key),
    });
  }
}

export function readStorage(key, area = "local") {
  return withStorage(area, (storage) => storage.getItem(key));
}

export function writeStorage(key, value, area = "local") {
  return withStorage(area, (storage) => storage.setItem(key, value));
}

export function removeStorage(key, area = "local") {
  return withStorage(area, (storage) => storage.removeItem(key));
}
