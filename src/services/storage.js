export function loadFromStorage(key, fallbackValue) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallbackValue;
}

export function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
