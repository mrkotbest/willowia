import { Grove } from './grove.ts';

const STEP: number = 1 / 60;
const SLOWEST: number = 0.1;
const SHARPEST: number = 2;
const LINE: number = 1.1;
const TOO_SOON: number = 0.02;
const TOO_LATE: number = 0.2;
const STILL: string = '(prefers-reduced-motion: reduce)';
const DARK: string = '(prefers-color-scheme: dark)';
const LOOK: string[] = ['data-theme', 'data-colour'];

// Plants a grove on the canvas and keeps it moving until the returned function is called.
export function grow(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');

  if (context === null)
    return function idle(): void {};

  return bind(canvas, context);
}

function bind(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D): () => void {
  const motion = matchMedia(STILL);
  const scheme = matchMedia(DARK);
  const lifetime = new AbortController();
  let grove: Grove | null = null;
  let pointing: AbortController | null = null;
  let still: boolean = motion.matches;
  let ink: string = '';
  let frame: number = 0;
  let last: number = 0;
  let left: number = 0;
  let pointerX: number = 0;
  let pointerY: number = 0;
  let pointerTime: number = -Infinity;

  function draw(): void {
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    context.fillStyle = ink;
    context.strokeStyle = ink;
    context.lineWidth = LINE;
    grove?.draw(context);
  }

  // A moving willow shows the new ink with its next frame; a still one has to be drawn again.
  function dye(): void {
    ink = getComputedStyle(canvas).color;

    if (still)
      draw();
  }

  function replant(): void {
    const sharpness: number = Math.min(SHARPEST, devicePixelRatio);

    canvas.width = canvas.clientWidth * sharpness;
    canvas.height = canvas.clientHeight * sharpness;
    context.scale(sharpness, sharpness);
    grove = new Grove(canvas.clientWidth, canvas.clientHeight);
    draw();
  }

  function tick(time: number): void {
    frame = requestAnimationFrame(tick);
    // A tab that was hidden must not make the branches catch up on all the time it missed.
    left += Math.min(SLOWEST, (time - last) / 1000);
    last = time;

    if (left < STEP)
      return;

    while (left >= STEP) {
      grove?.step(STEP);
      left -= STEP;
    }

    draw();
  }

  function move(event: PointerEvent): void {
    const passed: number = (event.timeStamp - pointerTime) / 1000;

    if (passed < TOO_SOON)
      return;

    if (passed < TOO_LATE)
      grove?.blow(event.clientX, event.clientY, (event.clientX - pointerX) / passed, (event.clientY - pointerY) / passed);

    pointerX = event.clientX;
    pointerY = event.clientY;
    pointerTime = event.timeStamp;
  }

  function press(event: PointerEvent): void {
    grove?.burst(event.clientX, event.clientY);
  }

  function run(): void {
    pointing = new AbortController();
    // Until the first move there is no speed, so the first one only marks where the pointer is.
    pointerTime = -Infinity;
    last = performance.now();
    left = 0;
    window.addEventListener('pointermove', move, { signal: pointing.signal, passive: true });
    window.addEventListener('pointerdown', press, { signal: pointing.signal, passive: true });
    frame = requestAnimationFrame(tick);
  }

  function halt(): void {
    cancelAnimationFrame(frame);
    pointing?.abort();
  }

  // A willow is drawn at rest when it must stand still, and sets off from rest when it may move again.
  function follow(): void {
    still = motion.matches;
    halt();

    if (still) {
      replant();
    } else {
      run();
    }
  }

  const colours = new MutationObserver(dye);
  const size = new ResizeObserver(replant);

  colours.observe(document.documentElement, { attributes: true, attributeFilter: LOOK });
  scheme.addEventListener('change', dye, { signal: lifetime.signal });
  motion.addEventListener('change', follow, { signal: lifetime.signal });
  size.observe(canvas);
  dye();

  if (!still)
    run();

  return function stop(): void {
    halt();
    lifetime.abort();
    colours.disconnect();
    size.disconnect();
  };
}
