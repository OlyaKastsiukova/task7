export async function request(method, url, body) {
  const response = await fetch(`/api${url}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({ error: 'The server is not available' }));
  if (!response.ok) throw new Error(data.error);
  return data;
}
