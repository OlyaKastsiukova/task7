import express from 'express';
import { getUser } from './users.js';
import { createBoard, getBoardList } from './boards.js';

const router = express.Router();
router.use(express.json());

router.get('/boards', (req, res) => {
  res.json(getBoardList());
});

router.post('/boards', (req, res) => {
  const user = getUser(req.body.user?.id, req.body.user?.name);
  res.status(201).json({ id: createBoard(user, req.body.name) });
});

router.put('/user', (req, res) => {
  res.json(getUser(req.body.id, req.body.name));
});

router.use((req, res) => res.status(404).json({ error: 'Not found' }));

router.use((error, req, res, next) => {
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : error.message });
});

export default router;
