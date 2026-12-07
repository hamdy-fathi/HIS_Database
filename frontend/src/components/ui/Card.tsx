type CardProps = {
  title?: string;
  children: React.ReactNode;
};

export function Card({ title, children }: CardProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      {title && (
        <h2 className="border-b border-gray-200 px-5 py-3 font-semibold">{title}</h2>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
