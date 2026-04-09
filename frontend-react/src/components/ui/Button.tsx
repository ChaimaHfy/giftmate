import { cn } from "../../utils/cn";

// Props for the Button component, extending the native button HTML attributes.
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  // Defines the visual style of the button.
  variant?: "primary" | "secondary";
};

// Reusable button component with support for primary and secondary variants.
export function Button({ variant = "primary", className, ...props }: Props) {
  return (
    <button
      // Merge the base button class, the selected variant class, and any custom className.
      className={cn(
        "btn",
        variant === "primary" ? "btn-primary" : "btn-secondary",
        className
      )}
      // Forward all other standard button props such as onClick, type, disabled, and children.
      {...props}
    />
  );
}