type RoomWallsProps = {
  width: number;
  dadoTop: number; // where the painted lower wall starts
  floorTop: number;
  height: number;
  x?: number;
  wall?: string; // the upper wall colour, default the sky-blue wall token
};

// The two-tone hospital wall: a pale upper wall, a white rail, a brick dado, then the floor.
export function RoomWalls({ width, dadoTop, floorTop, height, x = 0, wall = "var(--color-wall)" }: RoomWallsProps) {
  return (
    <g>
      <rect x={x} y={-2000} width={width} height={2000 + dadoTop} fill={wall} />
      <rect x={x} y={dadoTop} width={width} height={floorTop - dadoTop} fill="var(--color-dado)" />
      <rect x={x} y={dadoTop - 8} width={width} height={9} fill="var(--color-rail)" />
      <rect x={x} y={floorTop} width={width} height={height - floorTop + 2000} fill="var(--color-floor)" />
      <rect x={x} y={floorTop - 3} width={width} height={4} fill="var(--color-navy)" opacity={0.2} />
    </g>
  );
}
