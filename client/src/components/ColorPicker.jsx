import { useState } from 'react';
import { Popover, Tooltip } from 'antd';
import { COLORS } from '../utils/elements.js';

export default function ColorPicker({ color, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleSelect(value) {
    onChange(value);
    setIsOpen(false);
  }

  const palette = (
    <div className="colors">
      {COLORS.map(({ name, value }) => (
        <button key={value} type="button" aria-label={name} title={name} aria-pressed={value === color} onClick={() => handleSelect(value)}
          className={value === color ? 'color color-active' : 'color'} style={{ backgroundColor: value }} />
      ))}
    </div>
  );

  return (
    <Popover content={palette} trigger="click" placement="right" open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip title={isOpen ? '' : 'Color'} placement="right">
        <button type="button" className="tool" aria-label="Color">
          <span className="color" style={{ backgroundColor: color }} />
        </button>
      </Tooltip>
    </Popover>
  );
}
