/** Canvas and Hanzi Writer need plain colours, not oklch(): resolve a CSS colour through a 1px canvas. */
export function resolveColor(css: string): string {
  const el = document.createElement('span');
  el.style.color = css;
  document.body.appendChild(el);
  const c = getComputedStyle(el).color;
  el.remove();
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  cv.fillStyle = c; cv.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = cv.getImageData(0, 0, 1, 1).data;
  return a < 255 ? `rgba(${r},${g},${b},${(a / 255).toFixed(2)})` : `rgb(${r},${g},${b})`;
}
/** Resolve a design token, e.g. cssVar('--ink'). */
export const cssVar = (name: string) => resolveColor(`var(${name})`);
