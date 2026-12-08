import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const toneClasses = {
  neutral: "bg-primary-soft text-primary-text",
  danger: "bg-danger-soft text-danger-text",
};

type StatePanelProps = {
  icon: IconName;
  tone?: keyof typeof toneClasses;
  title: string;
  titleAs?: "h1" | "p"; // h1 when the panel is the whole page (not found, error)
  description: string;
  actions?: React.ReactNode;
  className?: string;
};

// A centred message with one clear next step: empty lists, missing records, failed pages.
export function StatePanel({ icon, tone = "neutral", title, titleAs: Title = "p", description, actions, className }: StatePanelProps) {
  return (
    <div className={cn("flex animate-rise flex-col items-center gap-3.5 text-center", className)}>
      <span className={cn("mb-1.5 flex size-18 items-center justify-center rounded-[20px]", toneClasses[tone])}>
        <Icon name={icon} className="size-8" />
      </span>
      <Title className="text-2xl leading-tight font-extrabold text-ink uppercase font-stretch-expanded">{title}</Title>
      <p className="max-w-sm text-base text-ink-2">{description}</p>
      {actions && <div className="mt-3.5 flex flex-wrap justify-center gap-2.5">{actions}</div>}
    </div>
  );
}
