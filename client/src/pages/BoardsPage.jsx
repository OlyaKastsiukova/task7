import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { App, Button, Skeleton } from 'antd';
import { ChevronRight, Pencil, Plus } from 'lucide-react';
import { request } from '../utils/api.js';
import NewBoardDialog from '../components/NewBoardDialog.jsx';

export default function BoardsPage({ user, onChangeName }) {
  const [boards, setBoards] = useState(null);
  const [error, setError] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { message } = App.useApp();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadBoards() {
      try {
        setBoards(await request('GET', '/boards'));
        setError('');
      } catch {
        setError('Cannot load the boards. Trying again…');
      }
    }
    document.title = 'Boards';
    loadBoards();
    const timer = setInterval(loadBoards, 4000);
    return () => clearInterval(timer);
  }, []);

  async function createBoard(name) {
    try {
      const { id } = await request('POST', '/boards', { name, user });
      navigate(`/board/${id}`);
    } catch (requestError) {
      message.error(requestError.message);
    }
  }

  return (
    <div className="boards-page">
      <header className="boards-header">
        <span>{user.name}</span>
        <Button type="text" icon={<Pencil size={16} />} onClick={onChangeName}>Change nickname</Button>
      </header>

      <main>
        <div className="boards-title">
          <h1>Boards</h1>
          <Button type="primary" size="large" icon={<Plus size={18} />} onClick={() => setIsDialogOpen(true)}>New board</Button>
        </div>
        {error && <p className="boards-error" role="alert">{error}</p>}
        {!boards && !error && <Skeleton active paragraph={{ rows: 5 }} title={false} />}
        {boards?.length === 0 && (
          <div className="boards-empty">
            <h2>No boards yet</h2>
            <p>Create the first one and start drawing.</p>
          </div>
        )}
        {boards?.length > 0 && (
          <ul className="board-rows">
            {boards.map((board) => (
              <li key={board.id}>
                <Link to={`/board/${board.id}`} className="board-row">
                  <div>
                    <h2>{board.name}</h2>
                    <p>Created by {board.author}</p>
                  </div>
                  <ChevronRight size={20} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      <NewBoardDialog open={isDialogOpen} onCancel={() => setIsDialogOpen(false)} onCreate={createBoard} />
    </div>
  );
}
