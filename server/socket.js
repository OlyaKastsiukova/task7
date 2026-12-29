import { randomUUID } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { getUser } from './users.js';
import * as boards from './boards.js';
import * as actions from './actions.js';
import { HttpError } from './errors.js';

const rooms = new Map();

function send(socket, message) {
  if (socket.readyState === socket.OPEN) socket.send(JSON.stringify(message));
}

function broadcast(boardId, message, exceptSocket) {
  for (const socket of rooms.get(boardId) || []) {
    if (socket !== exceptSocket) send(socket, message);
  }
}

function sendUndoTitles(boardId) {
  for (const socket of rooms.get(boardId) || []) {
    send(socket, { type: 'undoTitles', ...actions.getUndoTitles(boardId, socket.user.id) });
  }
}

function join(socket, { boardId, user }) {
  const board = boards.getBoard(boardId);
  socket.user = getUser(user?.id, user?.name);
  socket.boardId = boardId;
  if (!rooms.has(boardId)) rooms.set(boardId, new Set());
  rooms.get(boardId).add(socket);
  send(socket, { type: 'board', board, elements: boards.getElements(boardId) });
  sendUndoTitles(boardId);
}

function leave(socket) {
  const room = rooms.get(socket.boardId);
  if (!room) return;
  room.delete(socket);
  if (room.size === 0) rooms.delete(socket.boardId);
  broadcast(socket.boardId, { type: 'draft', socketId: socket.id, element: null });
}

function sendElement(socket, element, actionId) {
  if (!element) return;
  broadcast(socket.boardId, { type: 'element', element, actionId, socketId: socket.id });
  sendUndoTitles(socket.boardId);
}

function handleMessage(socket, message) {
  if (message.type === 'join' && !socket.boardId) return join(socket, message);
  if (!socket.boardId) return;

  const { boardId, user } = socket;
  switch (message.type) {
    case 'action':
      try {
        sendElement(socket, actions.doAction(boardId, user, message.action), message.action.id);
      } finally {
        send(socket, { type: 'actionDone', actionId: message.action?.id });
      }
      break;
    case 'undo':
      sendElement(socket, actions.undo(boardId, user));
      break;
    case 'redo':
      sendElement(socket, actions.redo(boardId, user));
      break;
    case 'draft':
      broadcast(boardId, { type: 'draft', socketId: socket.id, element: message.element }, socket);
      break;
  }
}

export function startSocketServer(server) {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 5 * 1024 * 1024 });

  wss.on('connection', (socket) => {
    socket.id = randomUUID();
    socket.isAlive = true;
    socket.on('pong', () => { socket.isAlive = true; });
    socket.on('error', () => socket.terminate());
    socket.on('close', () => leave(socket));
    socket.on('message', (data) => {
      try {
        handleMessage(socket, JSON.parse(data));
      } catch (error) {
        if (!(error instanceof HttpError)) console.error(error);
        const text = error instanceof HttpError ? error.message : 'Something went wrong';
        send(socket, { type: socket.boardId ? 'error' : 'closed', text });
      }
    });
  });

  setInterval(() => {
    for (const socket of wss.clients) {
      if (!socket.isAlive) socket.terminate();
      socket.isAlive = false;
      socket.ping();
    }
  }, 30000).unref();
}
