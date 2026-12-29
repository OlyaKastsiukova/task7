import db, { transaction } from './db.js';
import { getBoard } from './boards.js';
import { HttpError } from './errors.js';

const TYPES = ['pen', 'rect', 'circle'];
const NUMBERS = ['x', 'y', 'width', 'height', 'order'];

function cleanFields(input) {
  const fields = {};
  for (const key of NUMBERS) {
    if (Number.isFinite(input[key])) fields[key] = input[key];
  }
  if (Array.isArray(input.points) && input.points.length <= 20000 && input.points.every(Number.isFinite)) {
    fields.points = input.points;
  }
  if (/^#[0-9a-f]{6}$/i.test(input.color)) fields.color = input.color;
  return fields;
}

function getRow(elementId) {
  return db.prepare('SELECT * FROM elements WHERE id = ?').get(elementId);
}

function saveElement(boardId, { data, deleted, lastAction }) {
  db.prepare(
    `INSERT INTO elements (id, board_id, data, deleted, last_action) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET data = excluded.data, deleted = excluded.deleted, last_action = excluded.last_action`,
  ).run(data.id, boardId, JSON.stringify(data), deleted ? 1 : 0, lastAction);
  return { ...data, deleted };
}

export function doAction(boardId, user, action) {
  getBoard(boardId);
  const { id, title, element } = action || {};
  if (typeof id !== 'string' || typeof element?.id !== 'string') throw new HttpError(400, 'Wrong action');
  if (db.prepare('SELECT 1 FROM actions WHERE id = ?').get(id)) return null;

  const row = getRow(element.id);
  if (row && (row.deleted || row.board_id !== boardId)) return null;
  if (!row && !TYPES.includes(element.type)) throw new HttpError(400, 'Wrong element');

  const before = row ? { data: JSON.parse(row.data), deleted: false, lastAction: row.last_action } : null;
  const oldData = before ? before.data : { id: element.id, type: element.type, x: 0, y: 0 };
  const after = { data: { ...oldData, ...cleanFields(element) }, deleted: false, lastAction: id };

  return transaction(() => {
    db.prepare("UPDATE actions SET status = 'dropped' WHERE board_id = ? AND user_id = ? AND status = 'undone'").run(
      boardId, user.id,
    );
    db.prepare('INSERT INTO actions (id, board_id, user_id, title, change) VALUES (?, ?, ?, ?, ?)').run(
      id, boardId, user.id, String(title || 'Change').slice(0, 80), JSON.stringify({ before, after }),
    );
    return saveElement(boardId, after);
  });
}

function getUserActions(boardId, userId, status) {
  const order = status === 'done' ? 'number' : 'undo_number';
  return db
    .prepare(`SELECT * FROM actions WHERE board_id = ? AND user_id = ? AND status = ? ORDER BY ${order} DESC`)
    .all(boardId, userId, status)
    .map((action) => ({ ...action, ...JSON.parse(action.change) }));
}

function findUndo(boardId, userId) {
  return getUserActions(boardId, userId, 'done').find(
    (action) => getRow(action.after.data.id).last_action === action.id,
  );
}

function findRedo(boardId, userId) {
  return getUserActions(boardId, userId, 'undone').find(
    (action) => getRow(action.after.data.id).last_action === (action.before?.lastAction ?? null),
  );
}

export function undo(boardId, user) {
  const action = findUndo(boardId, user.id);
  if (!action) return null;
  const state = action.before || { ...action.after, deleted: true, lastAction: null };
  return transaction(() => {
    const { last } = db.prepare('SELECT MAX(undo_number) AS last FROM actions WHERE board_id = ?').get(boardId);
    db.prepare("UPDATE actions SET status = 'undone', undo_number = ? WHERE id = ?").run((last || 0) + 1, action.id);
    return saveElement(boardId, state);
  });
}

export function redo(boardId, user) {
  const action = findRedo(boardId, user.id);
  if (!action) return null;
  return transaction(() => {
    db.prepare("UPDATE actions SET status = 'done', undo_number = NULL WHERE id = ?").run(action.id);
    return saveElement(boardId, action.after);
  });
}

export function getUndoTitles(boardId, userId) {
  return {
    undo: findUndo(boardId, userId)?.title || null,
    redo: findRedo(boardId, userId)?.title || null,
  };
}
