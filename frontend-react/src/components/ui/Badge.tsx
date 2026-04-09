import { cn } from "../../utils/cn";

// Props for the Badge component, extending standard span HTML attributes.
type Props = React.HTMLAttributes<HTMLSpanElement> & {
  // Controls the visual style of the badge.
  variant?: "neutral" | "accent";
};

// Small reusable label component used to display highlighted text or status.
export function Badge({ variant = "neutral", className, ...props }: Props) {
  return (
    <span
      // Combine the base badge class with the optional accent modifier and custom classes.
      className={cn("badge", variant === "accent" && "badge--accent", className)}
      // Forward all additional span props such as children, id, onClick, etc.
      {...props}
    />
  );
}