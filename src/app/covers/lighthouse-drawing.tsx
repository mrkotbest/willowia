const NAVY: string = '#17324a';
const SEA_TOP: number = 212;
const ROW_GAP: number = 17;
const RISE: number = 9;
const ARC: number = 40;
const ARCS: number = 8;
const ROWS: number[] = [0, 1, 2, 3, 4, 5];

// Each arc after the first one is its mirror image, which is what makes the line a wave.
const FOLLOWING: string = `t${ARC} 0`.repeat(ARCS - 1);

interface Wave {
  path: string;
  width: number;
  opacity: number;
}

function waveOf(row: number): Wave {
  return {
    path: `M-10 ${SEA_TOP + ROW_GAP * row}q${ARC / 2} -${RISE - row} ${ARC} 0${FOLLOWING}`,
    width: (14 + 9 * row) / 10,
    opacity: (28 + 12 * row) / 100,
  };
}

const WAVES: Wave[] = ROWS.map(waveOf);

export function LighthouseDrawing() {
  return (
    <>
      <path d="M196 96L-20 40V150Z" fill="#f2cf63" opacity=".85" />
      <path d="M188 208L193 92H209L214 208Z" fill={NAVY} />
      <path d="M190.5 150L191.6 128H210.4L211.5 150Z" fill="#e6ebe7" />
      <rect x="190" y="82" width="22" height="13" rx="2" fill="#c2453d" />
      {WAVES.map(function show(wave: Wave) {
        return <path key={wave.path} d={wave.path} fill="none" stroke={NAVY} strokeWidth={wave.width} opacity={wave.opacity} />;
      })}
    </>
  );
}
