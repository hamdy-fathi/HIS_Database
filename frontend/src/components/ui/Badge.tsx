const colorClasses = {
  gray: "bg-gray-100 text-gray-700",
  green: "bg-green-100 text-green-700",
  blue: "bg-blue-100 text-blue-700",
  red: "bg-red-100 text-red-700",
};

export type BadgeColor = keyof typeof colorClasses;

type BadgeProps = {
  color: BadgeColor;
  children: React.ReactNode;
};

export function Badge({ color, children }: BadgeProps) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClasses[color]}`}>
      {children}
    </span>
  );
}
