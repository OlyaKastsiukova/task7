import { Tooltip } from 'antd';
import { Circle, Hand, MousePointer2, Pencil, Square } from 'lucide-react';
import ColorPicker from './ColorPicker.jsx';

const TOOLS = [
  { name: 'pen', label: 'Pen', Icon: Pencil },
  { name: 'rect', label: 'Rectangle', Icon: Square },
  { name: 'circle', label: 'Circle', Icon: Circle },
  { name: 'move', label: 'Move object', Icon: MousePointer2 },
  { name: 'scroll', label: 'Scroll board', Icon: Hand },
];

export default function Toolbar({ tool, onChange, color, onColorChange }) {
  return (
    <div className="bar toolbar" role="toolbar" aria-label="Drawing tools">
      {TOOLS.map(({ name, label, Icon }) => (
        <Tooltip key={name} title={label} placement="right">
          <button type="button" aria-label={label} aria-pressed={tool === name} onClick={() => onChange(name)}
            className={tool === name ? 'tool tool-active' : 'tool'}>
            <Icon size={20} strokeWidth={1.8} />
          </button>
        </Tooltip>
      ))}
      <ColorPicker color={color} onChange={onColorChange} />
    </div>
  );
}
