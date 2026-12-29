# Collaborative drawing board

Enter a nickname, open a board and draw together with other people in real time.

## Run

Node.js 22.13 or newer is needed.

```
npm install
npm run build
npm start
```

Open http://localhost:3000. To try it as two users, open a second tab and enter another nickname.

For development run `npm run dev` (server) and `npm run client` (Vite) in two terminals.

## Stack

- Server: Express, `ws` (WebSocket), SQLite (built into Node.js)
- Client: React, Vite, Konva (`react-konva`), Ant Design

All data is in `data/boards.db`. The folder can be changed with the `DATA_DIR` variable, the port with `PORT`.
When the app is hosted, `DATA_DIR` must be on a permanent disk, otherwise the boards disappear after a restart.

## How undo works

Every element remembers the last action that changed it. An action can be undone only while it is still the last one
for its element. If another user changed the element later, the action is skipped and the previous one is undone.

## Structure

- `server/boards.js`: the list of boards
- `server/actions.js`: drawing actions, undo and redo
- `server/socket.js`: real-time messages, `server/routes.js`: HTTP API
- `client/src/useBoard.js`: connection to a board
- `client/src/components/Canvas.jsx`: drawing area
