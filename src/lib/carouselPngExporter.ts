import type { CarouselSlideData, ReadyCarousel } from './marketingCarouselsData';
import {
  CANVAS_FONT,
  CANVAS_H,
  CANVAS_PAD,
  CANVAS_W,
  CONTENT_W,
  drawOfficialArgusLogo,
  drawPillTag,
  drawWrappedText,
  roundRect,
  wrapLines,
} from './carouselCanvasPrimitives';

export async function renderSlideToCanvas(
  slide: CarouselSlideData,
  totalSlides: number,
  theme: 'dark' | 'light'
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && (document as any).fonts?.ready) {
    try {
      await (document as any).fonts.ready;
    } catch {}
  }

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d')!;
  const isDark = theme === 'dark';

  ctx.fillStyle = isDark ? '#080C14' : '#F8FAFC';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  if (isDark) {
    const grad = ctx.createRadialGradient(CANVAS_W * 0.8, CANVAS_H * 0.12, 40, CANVAS_W * 0.8, CANVAS_H * 0.12, 680);
    grad.addColorStop(0, 'rgba(67, 56, 202, 0.24)');
    grad.addColorStop(0.6, 'rgba(14, 165, 233, 0.08)');
    grad.addColorStop(1, 'rgba(8, 12, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  const kind = slide.kind || (slide.examQuote ? 'trap' : 'cover');
  let curY = 88;

  drawOfficialArgusLogo(ctx, CANVAS_PAD, curY, 74);
  ctx.font = `800 32px ${CANVAS_FONT}`;
  ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
  ctx.fillText('Argus', CANVAS_PAD + 92, curY + 33);
  ctx.font = `600 22px ${CANVAS_FONT}`;
  ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
  ctx.fillText('@argus_edu', CANVAS_PAD + 92, curY + 64);

  ctx.font = `800 24px ${CANVAS_FONT}`;
  const numStr = `${String(slide.slideNumber).padStart(2, '0')}/${String(totalSlides).padStart(2, '0')}`;
  const numW = ctx.measureText(numStr).width;
  ctx.fillStyle = isDark ? '#64748B' : '#94A3B8';
  ctx.fillText(numStr, CANVAS_W - CANVAS_PAD - numW, curY + 46);

  curY += 122;
  curY = drawPillTag(ctx, slide.tag, CANVAS_PAD, curY, isDark, 'indigo') + 48;

  if (kind === 'trap') {
    ctx.font = `700 32px ${CANVAS_FONT}`;
    const quoteLines = wrapLines(ctx, `✕ Na Prova: ${slide.examQuote || ''}`, CONTENT_W - 72);
    const redH = quoteLines.length * 46 + 64;
    roundRect(ctx, CANVAS_PAD, curY, CONTENT_W, redH, 24);
    ctx.fillStyle = isDark ? 'rgba(127, 29, 29, 0.34)' : '#FEF2F2';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = isDark ? '#EF4444' : '#F87171';
    ctx.stroke();
    ctx.fillStyle = isDark ? '#FCA5A5' : '#B91C1C';
    quoteLines.forEach((l, i) => ctx.fillText(l, CANVAS_PAD + 36, curY + 50 + i * 46));
    curY += redH + 46;

    ctx.font = `800 26px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#FBBF24' : '#B45309';
    ctx.fillText(`⚠ ${slide.trapTitle || 'A ARMADILHA DA BANCA:'}`, CANVAS_PAD, curY + 24);
    curY += 54;

    ctx.font = `500 33px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#E2E8F0' : '#1E293B';
    curY = drawWrappedText(ctx, slide.body, CANVAS_PAD, curY + 18, CONTENT_W, 48) + 38;

    if (slide.legalBase) {
      ctx.font = `700 30px ${CANVAS_FONT}`;
      const lawLines = wrapLines(ctx, `⚖ Base Legal: ${slide.legalBase}`, CONTENT_W - 72);
      const greenH = lawLines.length * 44 + 64;
      roundRect(ctx, CANVAS_PAD, curY, CONTENT_W, greenH, 24);
      ctx.fillStyle = isDark ? 'rgba(6, 78, 59, 0.42)' : '#ECFDF5';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isDark ? '#10B981' : '#34D399';
      ctx.stroke();
      ctx.fillStyle = isDark ? '#A7F3D0' : '#065F46';
      lawLines.forEach((l, i) => ctx.fillText(l, CANVAS_PAD + 36, curY + 48 + i * 44));
    }
  } else if (kind === 'comparison') {
    ctx.font = `800 62px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
    curY = drawWrappedText(ctx, slide.headline || '', CANVAS_PAD, curY + 46, CONTENT_W, 74) + 26;
    ctx.font = `500 34px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#CBD5E1' : '#334155';
    curY = drawWrappedText(ctx, slide.body, CANVAS_PAD, curY + 18, CONTENT_W, 50) + 52;

    const colW = (CONTENT_W - 36) / 2;
    roundRect(ctx, CANVAS_PAD, curY, colW, 250, 24);
    ctx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.65)' : '#F1F5F9';
    ctx.fill();
    ctx.strokeStyle = isDark ? '#334155' : '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.stroke();

    roundRect(ctx, CANVAS_PAD + colW + 36, curY, colW, 250, 24);
    ctx.fillStyle = isDark ? 'rgba(6, 78, 59, 0.42)' : '#ECFDF5';
    ctx.fill();
    ctx.strokeStyle = '#10B981';
    ctx.stroke();

    ctx.font = `700 27px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#CBD5E1' : '#475569';
    ctx.fillText(slide.leftCompare?.title || 'Ler apenas PDF', CANVAS_PAD + 32, curY + 66);
    ctx.font = `800 44px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#94A3B8' : '#334155';
    ctx.fillText(slide.leftCompare?.metric || '60% acertos', CANVAS_PAD + 32, curY + 136);
    ctx.font = `500 24px ${CANVAS_FONT}`;
    ctx.fillText(slide.leftCompare?.sub || '', CANVAS_PAD + 32, curY + 186);

    const rx = CANVAS_PAD + colW + 68;
    ctx.font = `700 27px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#FFFFFF' : '#065F46';
    ctx.fillText(slide.rightCompare?.title || 'Treino Ativo Argus', rx, curY + 66);
    ctx.font = `800 44px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#34D399' : '#047857';
    ctx.fillText(`✓ ${slide.rightCompare?.metric || '85%+ acertos'}`, rx, curY + 136);
    ctx.font = `500 24px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#A7F3D0' : '#065F46';
    ctx.fillText(slide.rightCompare?.sub || '', rx, curY + 186);
  } else if (kind === 'features') {
    ctx.font = `800 60px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
    curY = drawWrappedText(ctx, slide.headline || '', CANVAS_PAD, curY + 46, CONTENT_W, 72) + 34;

    (slide.bullets || []).forEach((b) => {
      ctx.font = `600 32px ${CANVAS_FONT}`;
      const lines = wrapLines(ctx, `✓  ${b}`, CONTENT_W - 60);
      const rowH = lines.length * 46 + 44;
      roundRect(ctx, CANVAS_PAD, curY, CONTENT_W, rowH, 20);
      ctx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.55)' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.25)' : '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = isDark ? '#F1F5F9' : '#0F172A';
      lines.forEach((l, i) => ctx.fillText(l, CANVAS_PAD + 30, curY + 44 + i * 46));
      curY += rowH + 22;
    });
  } else {
    ctx.font = `800 ${kind === 'cover' ? 72 : 64}px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
    curY = drawWrappedText(ctx, slide.headline || '', CANVAS_PAD, curY + 62, CONTENT_W, kind === 'cover' ? 86 : 78) + 34;
    ctx.font = `500 36px ${CANVAS_FONT}`;
    ctx.fillStyle = isDark ? '#CBD5E1' : '#334155';
    curY = drawWrappedText(ctx, slide.body, CANVAS_PAD, curY + 20, CONTENT_W, 52) + 52;

    if (slide.alertBadge) drawPillTag(ctx, `⚠ ${slide.alertBadge}`, CANVAS_PAD, curY, isDark, 'amber');
    if (slide.ctaButton) {
      roundRect(ctx, CANVAS_PAD, curY, 560, 96, 24);
      ctx.fillStyle = '#4338CA';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#818CF8';
      ctx.stroke();
      ctx.font = `800 32px ${CANVAS_FONT}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(slide.ctaButton, CANVAS_PAD + 44, curY + 59);
    }
  }

  ctx.strokeStyle = isDark ? '#1E293B' : '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CANVAS_PAD, CANVAS_H - 122);
  ctx.lineTo(CANVAS_W - CANVAS_PAD, CANVAS_H - 122);
  ctx.stroke();

  ctx.font = `600 24px ${CANVAS_FONT}`;
  ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
  ctx.fillText(slide.slideNumber === 1 ? `Deslize para ver as armadilhas • ${numStr}` : 'Argus • @argus_edu', CANVAS_PAD, CANVAS_H - 68);

  const rightFooter = slide.saveHint || (slide.slideNumber < totalSlides ? 'Deslize →' : 'Link na bio ↗');
  const rw = ctx.measureText(rightFooter).width;
  ctx.fillStyle = isDark ? '#818CF8' : '#4338CA';
  ctx.fillText(rightFooter, CANVAS_W - CANVAS_PAD - rw, CANVAS_H - 68);

  return canvas;
}

export async function downloadSlideAsPng(
  slide: CarouselSlideData,
  totalSlides: number,
  theme: 'dark' | 'light',
  carouselId: string
): Promise<void> {
  const canvas = await renderSlideToCanvas(slide, totalSlides, theme);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `argus-${carouselId}-slide-0${slide.slideNumber}-1080x1350.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function downloadAllSlidesAsPng(
  carousel: ReadyCarousel,
  theme: 'dark' | 'light'
): Promise<void> {
  for (const slide of carousel.slides) {
    await downloadSlideAsPng(slide, carousel.slides.length, theme, carousel.id);
    await new Promise((r) => setTimeout(r, 220));
  }
}
