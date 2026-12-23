// core/net.js
// Единая точка для HTTP. На сайте — fetch, в приложении — нативный HTTP или прокси.

let _impl = null;

export function setNetImpl(impl) {
  _impl = impl;
}

export async function get(url, params = {}) {
  if (!_impl) throw new Error('net: impl not set');
  return _impl.get(url, params);
}

// Реализация по умолчанию для браузера и Node 18+
export const fetchNet = {
  async get(url, params = {}) {
    const u = new URL(url, typeof location !== 'undefined' ? location.origin : 'http://localhost');
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    const res = await fetch(u.toString());
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
    return res.json();
  },
};