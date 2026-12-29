import { Button, Tooltip } from 'antd';
import { Minus, Plus, Redo2, Undo2 } from 'lucide-react';

export default function BottomBar({ titles, send, scale, onZoom }) {
  return (
    <div className="bottom-bar">
      <div className="bar">
        <Tooltip title={titles.undo ? `Undo: ${titles.undo} (Ctrl+Z)` : 'Nothing to undo'}>
          <Button type="text" className="undo-button" aria-label={`Undo ${titles.undo || ''}`} disabled={!titles.undo}
            icon={<Undo2 size={18} />} onClick={() => send({ type: 'undo' })}>
            <span className="wide-only">{titles.undo || 'Undo'}</span>
          </Button>
        </Tooltip>
        <Tooltip title={titles.redo ? `Redo: ${titles.redo} (Ctrl+Shift+Z)` : 'Nothing to redo'}>
          <Button type="text" className="undo-button" aria-label={`Redo ${titles.redo || ''}`} disabled={!titles.redo}
            icon={<Redo2 size={18} />} onClick={() => send({ type: 'redo' })}>
            <span className="wide-only">{titles.redo || 'Redo'}</span>
          </Button>
        </Tooltip>
      </div>
      <div className="bar">
        <Tooltip title="Zoom out"><Button type="text" aria-label="Zoom out" icon={<Minus size={18} />} onClick={() => onZoom(0.8)} /></Tooltip>
        <span className="zoom-value">{Math.round(scale * 100)}%</span>
        <Tooltip title="Zoom in"><Button type="text" aria-label="Zoom in" icon={<Plus size={18} />} onClick={() => onZoom(1.25)} /></Tooltip>
      </div>
    </div>
  );
}
