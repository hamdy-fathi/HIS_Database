type FormColumnsProps = {
  children: React.ReactNode; // two groups of fields, in the order they are filled in
};

// A long form as two pages side by side, like an open folder: the first group, then the second.
// Both sides are equally tall, and the second one ends with <FormActions>. On small screens the
// groups stack in the same order.
export function FormColumns({ children }: FormColumnsProps) {
  return <div className="grid gap-x-[4%] gap-y-9 lg:grid-cols-2">{children}</div>;
}
