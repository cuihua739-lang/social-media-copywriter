import { API_BASE } from './utils/constants.js';

let abortController = null;

export async function fetchConfig() {
  try {
    const resp = await fetch(`${API_BASE}/config`);
    if (!resp.ok) throw new Error(`Config fetch failed: ${resp.status}`);
    return await resp.json();
  } catch (err) {
    console.error('Failed to fetch config:', err);
    throw err;
  }
}

export async function checkHealth() {
  try {
    const resp = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
    if (!resp.ok) return false;
    const data = await resp.json();
    return data.status === 'ok';
  } catch {
    return false;
  }
}

export async function generateContent(request) {
  // Cancel any in-flight request
  if (abortController) {
    abortController.abort();
  }
  abortController = new AbortController();

  try {
    const resp = await fetch(`${API_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: abortController.signal,
    });

    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({}));
      throw new Error(errData.detail?.message || errData.message || `请求失败 (${resp.status})`);
    }

    return await resp.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('请求已取消');
    }
    throw err;
  } finally {
    abortController = null;
  }
}

export function cancelPendingRequest() {
  if (abortController) {
    abortController.abort();
    abortController = null;
  }
}

// Persona APIs
export async function fetchPersonas() {
  const resp = await fetch(`${API_BASE}/personas`);
  if (!resp.ok) throw new Error('获取人设列表失败');
  return await resp.json();
}

export async function createPersona(data) {
  const resp = await fetch(`${API_BASE}/personas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!resp.ok) {
    const errData = await resp.json().catch(() => ({}));
    throw new Error(errData.detail || '创建人设失败');
  }
  return await resp.json();
}

export async function updatePersona(id, data) {
  const resp = await fetch(`${API_BASE}/personas/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!resp.ok) {
    const errData = await resp.json().catch(() => ({}));
    throw new Error(errData.detail || '更新人设失败');
  }
  return await resp.json();
}

export async function deletePersona(id) {
  const resp = await fetch(`${API_BASE}/personas/${id}`, { method: 'DELETE' });
  if (!resp.ok && resp.status !== 204) {
    throw new Error('删除人设失败');
  }
}

// Video generation API
export async function generateVideo(request) {
  if (abortController) {
    abortController.abort();
  }
  abortController = new AbortController();

  try {
    const resp = await fetch(`${API_BASE}/video/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: abortController.signal,
    });

    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({}));
      throw new Error(errData.detail?.message || errData.message || `请求失败 (${resp.status})`);
    }

    return await resp.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('请求已取消');
    }
    throw err;
  } finally {
    abortController = null;
  }
}
