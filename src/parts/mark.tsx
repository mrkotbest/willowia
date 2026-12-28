interface Leaf {
  outline: string;
  opacity?: number;
}

const LEAVES: Leaf[] = [
  { outline: 'M4 7Q11.82 14.91 11 26Q3.18 18.09 4 7Z' },
  { outline: 'M16 9Q17.91 18.8 11 26Q9.09 16.2 16 9Z', opacity: 0.62 },
  { outline: 'M16 9Q22.91 16.2 21 26Q14.09 18.8 16 9Z' },
  { outline: 'M28 7Q28.82 18.09 21 26Q20.18 14.91 28 7Z', opacity: 0.62 },
];

// Four leaves of a willow: a W, and an open book seen from its lower edge.
export function Mark() {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className="size-6 text-primary">
      {LEAVES.map(function draw({ outline, opacity }) {
        return <path key={outline} d={outline} opacity={opacity} />;
      })}
    </svg>
  );
}
