import { memo } from 'react';
import { Ellipse, Group, Line, Rect } from 'react-konva';
import { COLORS } from '../utils/elements.js';

const baseProps = {
  strokeWidth: 4, lineCap: 'round', lineJoin: 'round', hitStrokeWidth: 16, perfectDrawEnabled: false,
};

function ElementShape({ element, draggable }) {
  const { type, width, height, points, color = COLORS[0].value } = element;
  const lineProps = { ...baseProps, stroke: color };
  return (
    <Group id={element.id} x={element.x} y={element.y} draggable={draggable}>
      {type === 'pen' && <Line {...lineProps} points={points.length === 2 ? [...points, 0.1, 0.1] : points} tension={0.4} />}
      {type === 'rect' && <Rect {...lineProps} fill="#ffffff" width={width} height={height} cornerRadius={Math.min(8, width / 4, height / 4)} />}
      {type === 'circle' && <Ellipse {...lineProps} fill="#ffffff" x={width / 2} y={height / 2} radiusX={width / 2} radiusY={height / 2} />}
    </Group>
  );
}

export default memo(ElementShape);
