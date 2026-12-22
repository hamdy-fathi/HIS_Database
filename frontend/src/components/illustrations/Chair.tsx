type ChairProps = {
  colour?: "sun" | "brick"; // waiting-room chairs are mustard
};

// A waiting-room chair seen straight on, standing on y = 0. Draw it inside an <svg>.
export function Chair({ colour = "sun" }: ChairProps) {
  const fill = colour === "sun" ? "var(--color-sun)" : "var(--color-cloth-2)";
  return (
    <g>
      <path d="M-26-46V0M26-46V0" stroke="var(--color-navy)" strokeWidth={4} />
      <rect x={-29} y={-92} width={58} height={50} rx={9} fill={fill} />
      <rect x={-32} y={-52} width={64} height={11} rx={4} fill={fill} />
      <rect x={-32} y={-44} width={64} height={4} fill="var(--color-navy)" opacity={0.22} />
    </g>
  );
}
