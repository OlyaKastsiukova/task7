import db from './db.js';
import { HttpError } from './errors.js';

export function getUser(id, nickname) {
  const name = String(nickname || '').trim().slice(0, 24);
  if (!name || String(id || '').length < 20) {
    throw new HttpError(401, 'Please enter a nickname');
  }
  db.prepare(
    'INSERT INTO users (id, name) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name',
  ).run(id, name);
  return { id, name };
}
