type ArchWindowProps = {
  x: number; // left edge
  y: number; // top of the arch
  width: number;
  height: number;
};

// An arched window with white frames. The glass takes --sky from the scene, so it can follow the time of day.
export function ArchWindow({ x, y, width: w, height: h }: ArchWindowProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${h}V${w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${h}z`} fill="var(--sky, var(--color-sky))" stroke="var(--color-white)" strokeWidth={10} />
      <path d={`M${w / 2} 0V${h}M0 ${h * 0.55}h${w}`} stroke="var(--color-white)" strokeWidth={6} />
      <rect x={-14} y={h} width={w + 28} height={12} fill="var(--color-white)" />
    </g>
  );
}
