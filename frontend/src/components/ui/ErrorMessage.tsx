import { Icon } from "@/components/ui/Icon";

type ErrorMessageProps = {
  id?: string; // lets a field point at its error with aria-describedby
  children: React.ReactNode;
};

// Errors are marked by icon and text as well as colour, so colour never carries the meaning alone.
export function ErrorMessage({ id, children }: ErrorMessageProps) {
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-sm font-semibold text-red-700">
      <Icon name="alert" className="mt-px size-4" />
      <span>{children}</span>
    </p>
  );
}
