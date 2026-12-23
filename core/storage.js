// core/storage.js
// Единая точка для кэша. На сайте — localStorage, в приложении — нативное хранилище.

let _impl = null;

export function setStorageImpl(impl) {
  _impl = impl;
}

export function getItem(key) {
  return _impl ? _impl.get(key) : null;
}

export function setItem(key, val) {
  if (_impl) _impl.set(key, val);
}

export function removeItem(key) {
  if (_impl) _impl.remove(key);
}

// Простая реализация в памяти — для тестов и Node
export const memoryStorage = {
  _m: new Map(),
  get(k) { return this._m.get(k) ?? null; },
  set(k, v) { this._m.set(k, v); },
  remove(k) { this._m.delete(k); },
};