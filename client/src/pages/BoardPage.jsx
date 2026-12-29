import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, Result, Spin, Tooltip } from 'antd';
import { ArrowLeft } from 'lucide-react';
import useBoard from '../useBoard.js';
import { COLORS, fitView, zoomView } from '../utils/elements.js';
import Canvas from '../components/Canvas.jsx';
import Toolbar from '../components/Toolbar.jsx';
import BottomBar from '../components/BottomBar.jsx';

export default function BoardPage({ user }) {
  const { boardId } = useParams();
  const { status, closeReason, board, elements, drafts, undoTitles, send, doAction } = useBoard(boardId, user);
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState(COLORS[0].value);
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });

  const sortedElements = useMemo(
    () => Object.values(elements).sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1)),
    [elements],
  );

  useEffect(() => {
    if (!board) return;
    document.title = board.name;
    setView(fitView(sortedElements));
  }, [board?.id]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (!event.ctrlKey && !event.metaKey) return;
      const isRedo = event.code === 'KeyY' || (event.code === 'KeyZ' && event.shiftKey);
      if (!isRedo && event.code !== 'KeyZ') return;
      event.preventDefault();
      send({ type: isRedo ? 'redo' : 'undo' });
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [send]);

  function zoom(factor) {
    setView((current) => zoomView(current, window.innerWidth / 2, window.innerHeight / 2, factor));
  }

  if (status === 'closed') {
    return (
      <Result className="board-closed" status="info" title={closeReason}
        extra={<Link to="/"><Button type="primary">Back to boards</Button></Link>} />
    );
  }
  if (!board) return <div className="board-loading"><Spin size="large" /></div>;

  return (
    <div className="board-page">
      <Canvas tool={tool} color={color} elements={sortedElements} drafts={drafts} view={view} setView={setView} send={send} doAction={doAction} />

      <div className="bar bar-top-left">
        <Tooltip title="All boards"><Link to="/" className="icon-link" aria-label="All boards"><ArrowLeft size={20} /></Link></Tooltip>
        <strong className="board-name">{board.name}</strong>
      </div>
      <Toolbar tool={tool} onChange={setTool} color={color} onColorChange={setColor} />
      <BottomBar titles={undoTitles} send={send} scale={view.scale} onZoom={zoom} />

      {status === 'reconnecting' && (
        <div className="reconnecting" role="status"><Spin size="small" /> Connection lost. Your changes will be sent when it is back.</div>
      )}
    </div>
  );
}
