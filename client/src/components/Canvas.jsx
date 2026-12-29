import { useEffect, useMemo, useRef, useState } from 'react';
import { Layer, Stage } from 'react-konva';
import { createElement, makeTitle, zoomView } from '../utils/elements.js';
import ElementShape from './ElementShape.jsx';

const SEND_INTERVAL = 40;
const CURSORS = { move: 'default', scroll: 'grab' };

const round = (value) => Math.round(value * 10) / 10;

export default function Canvas({ tool, color, elements, drafts, view, setView, send, doAction }) {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [drawing, setDrawing] = useState(null);
  const stageRef = useRef(null);
  const gestureRef = useRef(null);
  const pinchRef = useRef(null);
  const lastSentRef = useRef(0);

  useEffect(() => {
    const updateSize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const visibleElements = useMemo(() => {
    const result = new Map(elements.map((element) => [element.id, element]));
    for (const element of [...Object.values(drafts), drawing]) {
      if (element) result.set(element.id, element);
    }
    return [...result.values()];
  }, [elements, drafts, drawing]);

  function getPoint() {
    const position = stageRef.current.getPointerPosition();
    return { x: (position.x - view.x) / view.scale, y: (position.y - view.y) / view.scale };
  }

  function sendDraft(element) {
    if (Date.now() - lastSentRef.current < SEND_INTERVAL) return;
    lastSentRef.current = Date.now();
    send({ type: 'draft', element });
  }

  function cancelGesture() {
    if (gestureRef.current?.type === 'draw') send({ type: 'draft', element: null });
    gestureRef.current = null;
    setDrawing(null);
  }

  function handlePointerDown({ evt }) {
    if (!evt.isPrimary) return cancelGesture();
    if (evt.button !== 0 || tool === 'move') return;
    if (tool === 'scroll') {
      gestureRef.current = { type: 'scroll', startX: evt.clientX - view.x, startY: evt.clientY - view.y };
    } else {
      const start = getPoint();
      gestureRef.current = { type: 'draw', start, element: createElement(tool, color, start.x, start.y) };
      if (tool === 'pen') setDrawing(gestureRef.current.element);
    }
    stageRef.current.content.setPointerCapture(evt.pointerId);
  }

  function handlePointerMove({ evt }) {
    const gesture = gestureRef.current;
    if (!gesture || !evt.isPrimary) return;
    if (gesture.type === 'scroll') {
      setView((current) => ({ ...current, x: evt.clientX - gesture.startX, y: evt.clientY - gesture.startY }));
      return;
    }

    const { start, element } = gesture;
    const point = getPoint();
    if (element.type === 'pen') {
      const dx = point.x - start.x;
      const dy = point.y - start.y;
      if (Math.hypot(dx - element.points.at(-2), dy - element.points.at(-1)) * view.scale < 2) return;
      gesture.element = { ...element, points: [...element.points, round(dx), round(dy)] };
    } else {
      gesture.element = {
        ...element,
        x: Math.min(start.x, point.x), y: Math.min(start.y, point.y),
        width: Math.abs(point.x - start.x), height: Math.abs(point.y - start.y),
      };
    }
    setDrawing(gesture.element);
    sendDraft(gesture.element);
  }

  function handlePointerUp({ evt }) {
    const gesture = gestureRef.current;
    if (!gesture || !evt.isPrimary) return;
    let { element } = gesture;
    if (gesture.type === 'draw' && element.type !== 'pen' && Math.min(element.width, element.height) * view.scale < 3) {
      cancelGesture();
      return;
    }
    gestureRef.current = null;
    if (gesture.type !== 'draw') return;

    if (element.type === 'pen') {
      const xs = element.points.filter((_, i) => i % 2 === 0);
      const ys = element.points.filter((_, i) => i % 2 === 1);
      const left = xs.reduce((a, b) => Math.min(a, b));
      const top = ys.reduce((a, b) => Math.min(a, b));
      element = {
        ...element,
        x: element.x + left, y: element.y + top,
        width: xs.reduce((a, b) => Math.max(a, b)) - left, height: ys.reduce((a, b) => Math.max(a, b)) - top,
        points: element.points.map((value, i) => round(value - (i % 2 ? top : left))),
      };
    }
    setDrawing(null);
    doAction(makeTitle('Draw', element), element);
  }

  function getMovedElement(node) {
    const element = elements.find((item) => item.id === node.id());
    return element && { ...element, x: node.x(), y: node.y() };
  }

  function handleDragMove({ target }) {
    const element = getMovedElement(target);
    if (element) sendDraft(element);
  }

  function handleDragEnd({ target }) {
    const element = getMovedElement(target);
    if (element) doAction(makeTitle('Move', element), { id: element.id, x: element.x, y: element.y });
  }

  function handleWheel({ evt }) {
    evt.preventDefault();
    if (evt.ctrlKey || evt.metaKey) {
      const delta = Math.max(-50, Math.min(50, evt.deltaY));
      setView((current) => zoomView(current, evt.clientX, evt.clientY, Math.exp(-delta * 0.006)));
      return;
    }
    const [dx, dy] = evt.shiftKey && !evt.deltaX ? [evt.deltaY, 0] : [evt.deltaX, evt.deltaY];
    setView((current) => ({ ...current, x: current.x - dx, y: current.y - dy }));
  }

  function handleTouchMove({ evt }) {
    if (evt.touches.length !== 2) return;
    evt.preventDefault();
    const [a, b] = evt.touches;
    const now = {
      x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2,
      distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    };
    const last = pinchRef.current;
    pinchRef.current = now;
    if (!last) return cancelGesture();
    setView((current) => {
      const moved = { ...current, x: current.x + now.x - last.x, y: current.y + now.y - last.y };
      return zoomView(moved, now.x, now.y, now.distance / last.distance);
    });
  }

  return (
    <div className="canvas" style={{ cursor: CURSORS[tool] || 'crosshair' }}>
      <Stage ref={stageRef} width={size.width} height={size.height} x={view.x} y={view.y} scaleX={view.scale} scaleY={view.scale}
        onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}
        onPointerCancel={cancelGesture} onWheel={handleWheel} onTouchMove={handleTouchMove}
        onTouchEnd={() => { pinchRef.current = null; }}>
        <Layer onDragMove={handleDragMove} onDragEnd={handleDragEnd}>
          {visibleElements.map((element) => (
            <ElementShape key={element.id} element={element} draggable={tool === 'move'} />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}
