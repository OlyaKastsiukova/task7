export const COLORS = [
  { name: 'Black', value: '#1b1f2a' },
  { name: 'Gray', value: '#6b7280' },
  { name: 'Red', value: '#dc2f3c' },
  { name: 'Orange', value: '#ea6a12' },
  { name: 'Yellow', value: '#d99e00' },
  { name: 'Green', value: '#2a9450' },
  { name: 'Blue', value: '#2f5bea' },
  { name: 'Purple', value: '#7f45d6' },
];

const NAMES = { pen: 'pen stroke', rect: 'rectangle', circle: 'circle' };

export const makeTitle = (verb, element) => `${verb} ${NAMES[element.type]}`;

export function createElement(type, color, x, y) {
  const element = { id: crypto.randomUUID(), type, color, x, y, width: 0, height: 0, order: Date.now() };
  if (type === 'pen') element.points = [0, 0];
  return element;
}

export function fitView(elements) {
  const { innerWidth: width, innerHeight: height } = window;
  if (elements.length === 0) return { x: width / 2, y: height / 2, scale: 1 };

  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const element of elements) {
    left = Math.min(left, element.x);
    top = Math.min(top, element.y);
    right = Math.max(right, element.x + element.width);
    bottom = Math.max(bottom, element.y + element.height);
  }
  const padding = Math.min(110, width * 0.08);
  const scale = Math.max(0.1, Math.min(
    1,
    (width - padding * 2) / Math.max(right - left, 1),
    (height - padding * 2) / Math.max(bottom - top, 1),
  ));
  return { scale, x: width / 2 - ((left + right) / 2) * scale, y: height / 2 - ((top + bottom) / 2) * scale };
}

export function zoomView(view, x, y, factor) {
  const scale = Math.min(5, Math.max(0.1, view.scale * factor));
  const ratio = scale / view.scale;
  return { scale, x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio };
}
