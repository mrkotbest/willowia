const STEM: string = '#24361f';
const DARK_LEAF: string = '#24512f';
const LIGHT_LEAF: string = '#3f6b3a';

interface Spot {
  x: number;
  y: number;
  size: number;
}

interface Plant {
  place: string;
  stem: string;
  leaf: string;
}

interface Turned {
  turn: string;
  fill: string;
}

const SPOTS: Spot[] = [
  { x: 34, y: 176, size: 26 },
  { x: 104, y: 134, size: 34 },
  { x: 174, y: 184, size: 24 },
  { x: 250, y: 108, size: 42 },
];

const LEAVES: Turned[] = [
  { turn: 'rotate(-60)', fill: DARK_LEAF },
  { turn: 'rotate(-25)', fill: LIGHT_LEAF },
  { turn: 'rotate(15)', fill: LIGHT_LEAF },
  { turn: 'rotate(55)', fill: LIGHT_LEAF },
];

// The sizes are multiplied before they are divided, so that the numbers come out short.
function plantOf({ x, y, size }: Spot): Plant {
  const width: number = (size * 42) / 100;
  const middle: number = (size * 6) / 10;
  const top: number = (size * 5) / 4;

  return {
    place: `translate(${x} ${y})`,
    stem: `M0 ${size}V-${(size * 2) / 5}`,
    leaf: `M0 0Q${width} -${middle} 0 -${top}Q-${width} -${middle} 0 0`,
  };
}

const PLANTS: Plant[] = SPOTS.map(plantOf);

export function GardenDrawing() {
  return (
    <>
      <path d="M0 250V196H70V160H142V210H206V140H300V250Z" fill="#b2442f" />
      {PLANTS.map(function show(plant: Plant) {
        return (
          <g key={plant.place} transform={plant.place}>
            <path d={plant.stem} stroke={STEM} strokeWidth="3" />
            {LEAVES.map(function hang(leaf: Turned) {
              return <path key={leaf.turn} d={plant.leaf} fill={leaf.fill} transform={leaf.turn} />;
            })}
          </g>
        );
      })}
    </>
  );
}
