export interface RecapCanvasParams {
  mode: 'milestone' | 'weekly';
  habitName?: string;
  consistencyPercent: number;
  completedCount: number;
  totalScheduled: number;
  streakDays: number;
  momentumScores: readonly number[];
  periodLabel: string;
}

const WIDTH = 1080;
const HEIGHT = 1920;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export async function exportRecapPng(params: RecapCanvasParams): Promise<void> {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  ctx.fillStyle = '#F7F7F9';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Header brand
  ctx.fillStyle = '#111111';
  ctx.font = '700 54px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('rutin', 96, 170);
  const w = ctx.measureText('rutin').width;
  ctx.fillStyle = '#FF5A36';
  ctx.fillText('.', 96 + w, 170);

  ctx.fillStyle = '#8E8E93';
  ctx.font = '500 30px Inter, system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(params.periodLabel, WIDTH - 96, 168);

  // Main surface card
  drawRoundedRect(ctx, 80, 260, WIDTH - 160, 1340, 56);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E5E5EA';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  if (params.mode === 'milestone') {
    ctx.fillStyle = '#2EC4B6';
    ctx.font = '700 32px Inter, system-ui, sans-serif';
    ctx.fillText('MILESTONE TERCAPAI', WIDTH / 2, 390);
    ctx.fillStyle = '#111111';
    ctx.font = '800 132px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('60', WIDTH / 2, 560);
    ctx.fillStyle = '#FF5A36';
    ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Repetisi Tuntas!', WIDTH / 2, 640);
    ctx.fillStyle = '#3A3A3C';
    ctx.font = '500 34px Inter, system-ui, sans-serif';
    ctx.fillText(params.habitName ?? 'Ritme konsisten terbentuk', WIDTH / 2, 710);
  } else {
    ctx.fillStyle = '#2EC4B6';
    ctx.font = '700 30px Inter, system-ui, sans-serif';
    ctx.fillText('REKAP MINGGU INI', WIDTH / 2, 390);
    ctx.fillStyle = '#111111';
    ctx.font = '800 164px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${Math.round(params.consistencyPercent)}%`, WIDTH / 2, 575);
    ctx.fillStyle = '#3A3A3C';
    ctx.font = '600 36px Inter, system-ui, sans-serif';
    ctx.fillText(
      `Konsistensi · ${params.completedCount}/${params.totalScheduled} Selesai`,
      WIDTH / 2,
      650,
    );
  }

  // Momentum Path curve
  const scores = params.momentumScores.length >= 2 ? params.momentumScores : [35, 50, 48, 70, 82, 88, 95];
  const chartX = 156;
  const chartY = 860;
  const chartW = WIDTH - 312;
  const chartH = 260;

  const pts = scores.map((s, idx) => ({
    x: chartX + (idx / Math.max(1, scores.length - 1)) * chartW,
    y: chartY + chartH - (Math.max(0, Math.min(100, s)) / 100) * chartH,
  }));

  const grad = ctx.createLinearGradient(chartX, 0, chartX + chartW, 0);
  grad.addColorStop(0, '#2EC4B6');
  grad.addColorStop(1, '#FF5A36');

  ctx.beginPath();
  ctx.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i]!;
    const p1 = pts[i + 1]!;
    const midX = (p0.x + p1.x) / 2;
    ctx.bezierCurveTo(midX, p0.y, midX, p1.y, p1.x, p1.y);
  }
  ctx.strokeStyle = grad;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Streak badge
  drawRoundedRect(ctx, WIDTH / 2 - 220, 1280, 440, 110, 55);
  ctx.fillStyle = '#FFF8E6';
  ctx.fill();
  ctx.fillStyle = '#B47D00';
  ctx.font = '700 38px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${params.streakDays} Hari Beruntun`, WIDTH / 2, 1348);

  // Footer
  ctx.fillStyle = '#8E8E93';
  ctx.font = '500 30px Inter, system-ui, sans-serif';
  ctx.fillText('Bangun ritme harianmu bersama rutin.', WIDTH / 2, 1740);

  if (window.Rutin?.shareRecap) {
    const png = canvas.toDataURL('image/png').split(',')[1];
    if (!png || !window.Rutin.shareRecap(png)) throw new Error('PNG unavailable');
    return;
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  const link = document.createElement('a');
  link.download = `rutin-rekap-${params.mode}.png`;
  if (blob) {
    const url = URL.createObjectURL(blob);
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } else {
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
}
