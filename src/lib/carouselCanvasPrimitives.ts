export const CANVAS_W = 1080;
export const CANVAS_H = 1350;
export const CANVAS_PAD = 84;
export const CONTENT_W = CANVAS_W - CANVAS_PAD * 2;
export const CANVAS_FONT =
  '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawOfficialArgusLogo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 100;
  ctx.scale(scale, scale);

  roundRect(ctx, 2, 2, 96, 96, 24);
  ctx.fillStyle = '#080C14';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#334155';
  ctx.stroke();

  const wingPath = new Path2D(
    'M50 18 L83 76 L56.2 63.2 L59.8 56.5 L61.5 59.5 L69 63.5 L50 31 L31 63.5 L38.5 59.5 L40.2 56.5 L43.8 63.2 L17 76 Z'
  );
  ctx.fillStyle = '#FFFFFF';
  ctx.fill(wingPath);

  const corePath = new Path2D('M50 38.5 L58 53 L50 67.5 L42 53 Z');
  ctx.fillStyle = '#38BDF8';
  ctx.fill(corePath);
  ctx.restore();
}

export function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const lines = wrapLines(ctx, text, maxWidth);
  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + i * lineHeight);
  });
  return y + lines.length * lineHeight;
}

export function drawPillTag(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  isDark: boolean,
  variant: 'indigo' | 'amber' = 'indigo'
): number {
  ctx.font = `800 22px ${CANVAS_FONT}`;
  const textW = ctx.measureText(label).width;
  const pillW = textW + 44;
  const pillH = 50;
  roundRect(ctx, x, y, pillW, pillH, 16);
  if (variant === 'amber') {
    ctx.fillStyle = isDark ? 'rgba(245, 158, 11, 0.14)' : '#FEF3C7';
    ctx.strokeStyle = isDark ? 'rgba(251, 191, 36, 0.4)' : '#F59E0B';
  } else {
    ctx.fillStyle = isDark ? 'rgba(99, 102, 241, 0.16)' : '#EEF2FF';
    ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.38)' : '#C7D2FE';
  }
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle =
    variant === 'amber'
      ? isDark ? '#FCD34D' : '#B45309'
      : isDark ? '#C7D2FE' : '#3730A3';
  ctx.fillText(label, x + 22, y + 33);
  return y + pillH;
}
