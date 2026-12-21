type PlantProps = {
  x: number;
  y: number; // the floor
  scale?: number;
};

// A potted plant in a terracotta pot.
export function Plant({ x, y, scale = 1 }: PlantProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M0-40C-6-90-34-104-46-98c2 18 22 40 44 58M0-40c4-60 26-84 42-80 0 26-16 58-40 80M0-40c-10-60-6-92 4-104 14 20 10 70-2 104"
        fill="var(--color-leaf)"
      />
      <path d="M0-40c4-60 26-84 42-80-14 16-30 46-40 80z" fill="var(--color-leaf-dark)" />
      <path d="M-24-42h48l-7 42h-34z" fill="var(--color-pot)" />
      <path d="M4-42h20l-7 42H6z" fill="var(--color-pot-dark)" />
    </g>
  );
}
