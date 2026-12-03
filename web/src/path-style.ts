export function pathStyle(type: string) {
  if (type === 'steps') return { color: '#af4e0a', weight: 3.5, dashArray: '2 3' };
  if (type === 'service') return { color: '#ff3045', weight: 2, dashArray: '6 4' };
  return { color: '#08765d', weight: 3 };
}
