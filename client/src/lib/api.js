export class RequestError extends Error {
  constructor(status, code, fields) {
    super(code)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  // version GitHub Pages : pas de serveur (ce bloc disparaît de la version normale)
  if (import.meta.env.VITE_STATIC === '1') return (await import('../static/server.js')).handle(path, method, body)
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { 'X-Requested-With': 'vrm', ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new RequestError(0, 'offline')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new RequestError(response.status, data?.error ?? 'server_error', data?.fields)
  return data
}

export const post = (path, body = {}) => api(path, { method: 'POST', body })
