const WIRE: string = '#8c6f9c';
const GLASS: string = '#f3b95f';
const CREAM: string = '#f8ead0';
const DARK: string = '#3a2347';
const PANES: number[] = [0, 1, 2, 3, 4];
const PANES_LEFT: number = -22;
const PANES_STEP: number = 54;
const BRIGHT_PANE: number = 3;
const DIM_PANE: number = 1;

interface Pane {
  x: number;
  fill: string;
  opacity: number;
}

function paneOf(index: number): Pane {
  return {
    x: PANES_LEFT + PANES_STEP * index,
    fill: index === BRIGHT_PANE ? '#f8d576' : GLASS,
    opacity: index === DIM_PANE ? 0.35 : 1,
  };
}

const WINDOWS: Pane[] = PANES.map(paneOf);

export function TramDrawing() {
  return (
    <>
      <path d="M-10 74H320M-10 82H320" stroke={WIRE} strokeWidth="1.2" />
      <path d="M150 82L170 118H120Z" fill="none" stroke={WIRE} strokeWidth="2" />
      <rect x="-40" y="118" width="300" height="128" rx="16" fill="#c2453d" />
      <rect x="-40" y="196" width="300" height="12" fill={CREAM} opacity=".85" />
      {WINDOWS.map(function show(pane: Pane) {
        return <rect key={pane.x} x={pane.x} y="136" width="42" height="46" rx="6" fill={pane.fill} opacity={pane.opacity} />;
      })}
      <circle cx="162" cy="158" r="9" fill={DARK} />
      <path d="M146 182q16 -24 32 0Z" fill={DARK} />
      <path d="M-10 262H320" stroke={GLASS} strokeWidth="2" opacity=".55" />
    </>
  );
}
