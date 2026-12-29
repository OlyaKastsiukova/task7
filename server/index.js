import { createServer } from 'node:http';
import { resolve } from 'node:path';
import express from 'express';
import routes from './routes.js';
import { startSocketServer } from './socket.js';

const PORT = process.env.PORT || 3000;
const app = express();
const server = createServer(app);

app.use('/api', routes);
app.use(express.static('dist'));
app.use((req, res) => res.sendFile(resolve('dist/index.html')));

startSocketServer(server);
server.listen(PORT, () => console.log(`The server is running: http://localhost:${PORT}`));
