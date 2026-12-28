const ALONG: number = 0.38;
const ASIDE: number = 0.15;

export function outline(context: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number): void {
  const alongX: number = Math.sin(angle) * length;
  const alongY: number = Math.cos(angle) * length;
  const middleX: number = x + alongX * ALONG;
  const middleY: number = y + alongY * ALONG;
  const acrossX: number = alongY * ASIDE;
  const acrossY: number = -alongX * ASIDE;

  context.moveTo(x, y);
  context.quadraticCurveTo(middleX + acrossX, middleY + acrossY, x + alongX, y + alongY);
  context.quadraticCurveTo(middleX - acrossX, middleY - acrossY, x, y);
}
