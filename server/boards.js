import { randomUUID } from 'node:crypto';
import db from './db.js';
import { HttpError } from './errors.js';

export function getBoard(boardId) {
  const board = db.prepare('SELECT id, name FROM boards WHERE id = ?').get(boardId);
  if (!board) throw new HttpError(404, 'This board does not exist');
  return board;
}

export function getBoardList() {
  return db
    .prepare(
      `SELECT boards.id, boards.name, users.name AS author
       FROM boards JOIN users ON users.id = boards.owner_id
       ORDER BY boards.created_at DESC`,
    )
    .all();
}

export function createBoard(user, name) {
  const id = randomUUID();
  const cleanName = String(name || '').trim().slice(0, 60) || 'Untitled board';
  db.prepare('INSERT INTO boards (id, name, owner_id, created_at) VALUES (?, ?, ?, ?)').run(
    id, cleanName, user.id, Date.now(),
  );
  return id;
}

export function getElements(boardId) {
  return db
    .prepare('SELECT data FROM elements WHERE board_id = ? AND deleted = 0')
    .all(boardId)
    .map((row) => JSON.parse(row.data));
}
