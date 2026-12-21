type DeskProps = {
  x: number;
  y: number; // the floor
  scale?: number;
};

// The reception desk, with the back of a computer screen on top. The screen shows the HIS doorway.
export function Desk({ x, y, scale = 1 }: DeskProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-190} y={-190} width={380} height={190} fill="var(--color-wood)" />
      <rect x={-190} y={-160} width={380} height={8} fill="var(--color-wood-dark)" />
      <rect x={-206} y={-204} width={412} height={22} rx={3} fill="var(--color-wood-dark)" />
      <path d="M-150-130h92v104h-92zM-46-130H46v104h-92zM58-130h92v104H58z" fill="var(--color-wood-mid)" />
      <g transform="translate(74 -204)">
        <rect x={-58} y={-88} width={116} height={74} rx={6} fill="var(--color-navy)" />
        <path d="M-10-14h20l6 14h-32z" fill="var(--color-navy)" />
        <path d="M-9-38v-22a9 9 0 0 1 18 0v22z" fill="var(--color-white)" opacity={0.9} />
      </g>
    </g>
  );
}
