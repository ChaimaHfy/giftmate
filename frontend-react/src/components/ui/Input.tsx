import { cn } from "../../utils/cn";

// Props for the Input component, extending standard input HTML attributes.
type Props = React.InputHTMLAttributes<HTMLInputElement>;

// Reusable input component with the project's default input styling.
export function Input({ className, ...props }: Props) {
  return <input className={cn("input", className)} {...props} />;
}