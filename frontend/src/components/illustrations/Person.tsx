// One person, drawn straight on like an elevation drawing, standing on y = 0 (the floor).
// Draw it inside an <svg> and place it with a transform. Colours come from the illustration tokens,
// so the same person looks the same in light and dark.

export type PersonLook = "short" | "grey" | "beard" | "long" | "bob" | "hijab";

export type PersonFigure = {
  look: PersonLook;
  skin: 1 | 2 | 3 | 4;
  cloth: 1 | 2 | 3 | 4 | 5 | 6;
  trousers: 1 | 2 | 3;
};

type PersonProps = {
  figure: PersonFigure | null; // null: an empty dashed outline, for someone not described yet
  pose?: "sit" | "stand";
  coat?: boolean; // a white coat over the clothes: staff
  className?: string;
};

const NAVY = "var(--color-navy)";

function Head({ look, skin, skinShade, hair, cloth }: { look: PersonLook; skin: string; skinShade: string; hair: string; cloth: string }) {
  const face = (
    <>
      <path d="M-5-52h10v9c0 4-10 4-10 0z" fill={skinShade} />
      <path d="M-12.5-68c0-9 5-14 12.5-14s12.5 5 12.5 14c0 10-5 17-12.5 17s-12.5-7-12.5-17z" fill={skin} />
      <path d="M0-82c7.5 0 12.5 5 12.5 14 0 10-5 17-12.5 17 5-3 8-9 8-17s-3-12-8-14z" fill={skinShade} opacity={0.55} />
      <circle cx={-4.8} cy={-67.5} r={1.5} fill={NAVY} />
      <circle cx={4.8} cy={-67.5} r={1.5} fill={NAVY} />
      <path d="M-7.5-71.5q2.7-1.5 5 0M2.5-71.5q2.7-1.5 5 0" stroke={NAVY} strokeWidth={1.2} fill="none" strokeLinecap="round" />
      <path d="M.3-66l-1.6 5 2 .2" stroke={skinShade} strokeWidth={1.3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-3.5-56.8q3.5 2.2 7 0" stroke="var(--color-mouth)" strokeWidth={1.5} fill="none" strokeLinecap="round" />
    </>
  );
  const shortHair = <path d="M-13.5-66c-2-12 3-19 14-19s15 7 13 19c-1-4-2-6-4-8-6 1.5-13 1-16-1-3 2-6 5-7 9z" fill={hair} />;

  switch (look) {
    case "grey":
      return (
        <>
          {face}
          {shortHair}
          <path d="M-5-59.5c3-2.5 7-2.5 10 0-3 1.2-7 1.2-10 0z" fill={hair} />
        </>
      );
    case "beard":
      return (
        <>
          {face}
          {shortHair}
          <path
            d="M-12.5-66c0 11 5 17.5 12.5 17.5S12.5-55 12.5-66c-2 4-5 5-12.5 5s-10.5-1-12.5-5zM-3.5-57.2h7q-3.5 2.6-7 0z"
            fill={hair}
            fillRule="evenodd"
          />
        </>
      );
    case "long":
      return (
        <>
          <path d="M0-85c-13 0-16 9-16 19 0 11-2 17-3 24h38c-1-7-3-13-3-24 0-10-3-19-16-19z" fill={hair} />
          {face}
          <path d="M-13-65c0-10 6-14 10-17 3 6 9 9 16 12 0-10-5-15-13-15s-15 6-13 20z" fill={hair} />
        </>
      );
    case "bob":
      return (
        <>
          <path d="M-16-52v-15c0-12 6-18 16-18s16 6 16 18v15z" fill={hair} />
          {face}
          <path d="M-13-68c0-10 6-14 13-14s13 4 13 14c-8 0-18-1-26 0z" fill={hair} />
        </>
      );
    case "hijab":
      return (
        <>
          <path d="M0-87c-14 0-16 10-16 21 0 10-4 14-6 24 8 8 36 8 44 0-2-10-6-14-6-24 0-11-2-21-16-21z" fill={cloth} />
          <g transform="translate(0 -6.5) scale(.9)">{face}</g>
        </>
      );
    default:
      return (
        <>
          {face}
          {shortHair}
        </>
      );
  }
}

export function Person({ figure, pose = "sit", coat = false, className }: PersonProps) {
  if (!figure) {
    return (
      <g className={className}>
        <path
          d="M0-168a16 17 0 0 1 9 31c12 3 18 12 18 30v30h-9V-4H-18v-73h-9v-30c0-18 6-27 18-30A16 17 0 0 1 0-168z"
          fill="var(--color-paper)"
          stroke="var(--color-ink)"
          strokeWidth={1.8}
          strokeDasharray="4 4"
        />
      </g>
    );
  }

  const { look } = figure;
  const skin = `var(--color-skin-${figure.skin})`;
  const skinShade = `var(--color-skin-${figure.skin}-shade)`;
  const cloth = `var(--color-cloth-${figure.cloth})`;
  const clothShade = `var(--color-cloth-${figure.cloth}-shade)`;
  const trousers = `var(--color-trousers-${figure.trousers})`;
  const hair = look === "grey" ? "var(--color-hair-grey)" : look === "bob" ? "var(--color-hair-brown)" : "var(--color-hair-dark)";
  const sitting = pose === "sit";
  const hip = sitting ? 46 : 84;
  const robe = look === "hijab";
  const skirt = look === "long" || look === "bob";
  const sleeve = coat ? "var(--color-white)" : clothShade;

  const shoe = (x: number) => <path d={`M${x - 8} 0v-5c0-4 3-6 8-6s8 2 8 6v5z`} fill={NAVY} />;
  const shin = (x: number, top: number, fill: string) => <path d={`M${x - 6.5} ${-top}h13V-6h-13z`} fill={fill} />;
  const arm = (d: string, x: number, y: number) => (
    <>
      <path d={d} fill="none" stroke={sleeve} strokeWidth={10.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x} cy={y} r={5.2} fill={skin} />
    </>
  );

  let legs: React.ReactNode = null;
  if (robe) {
    legs = sitting ? (
      <>
        {shoe(-11)}
        {shoe(11)}
        <path d="M-23-54h46l4 24-3 24h-48l-3-24z" fill={cloth} />
        <path d="M-24-32c10 7 38 7 48 0l-3 26h-42z" fill={clothShade} />
      </>
    ) : (
      <>
        {shoe(-9)}
        {shoe(9)}
        <path d="M-19-96h38l10 90h-58z" fill={cloth} />
        <path d="M4-90h15l10 84H6z" fill={clothShade} />
      </>
    );
  } else if (sitting) {
    legs = (
      <>
        {shoe(-11)}
        {shoe(11)}
        {shin(-11, 42, skirt ? skin : trousers)}
        {shin(11, 42, skirt ? skin : trousers)}
        <path d="M-23-54h46l1 20c0 5-3 8-7 8h-34c-4 0-7-3-7-8z" fill={skirt ? clothShade : trousers} />
      </>
    );
  } else {
    legs = (
      <>
        {shoe(-9)}
        {shoe(9)}
        {skirt ? (
          <>
            {shin(-9, 40, skin)}
            {shin(9, 40, skin)}
            <path d="M-19-92h38l6 56h-50z" fill={clothShade} />
          </>
        ) : (
          <path d="M-19-92h38l-2 86H3L0-70-3-6h-14z" fill={trousers} />
        )}
      </>
    );
  }

  return (
    <g className={className}>
      {legs}
      <g transform={`translate(0 ${-hip})`}>
        <path d="M-23 0c-2-18-1-36 5-42 5-5 31-5 36 0 6 6 7 24 5 42z" fill={cloth} />
        {coat ? (
          <>
            <path d="M-23 0c-2-18-1-36 5-42 3-3 8-4 13-4L-4 0zM23 0c2-18 1-36-5-42-3-3-8-4-13-4L4 0z" fill="var(--color-white)" />
            <path d="M23 0c2-18 1-36-5-42l-4-2c3 14 3 30-1 44z" fill="var(--color-coat-shade)" />
          </>
        ) : (
          <path d="M7-46c5 0 9 2 11 4 6 6 7 24 5 42H9C13-16 12-34 7-46z" fill={clothShade} />
        )}
        {sitting ? arm("M-20-37l-6 23 13 9", -8, -4) : arm("M-20-37l-6 25 1 14", -25, 8)}
        {sitting ? arm("M20-37l6 23-13 9", 8, -4) : arm("M20-37l6 25-1 14", 25, 8)}
        {!robe && !skirt && <path d="M-6-46l6 9 6-9z" fill="var(--color-white)" />}
        <Head look={look} skin={skin} skinShade={skinShade} hair={hair} cloth={cloth} />
      </g>
    </g>
  );
}
