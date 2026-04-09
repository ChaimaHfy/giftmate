import { cn } from "../../utils/cn";

// Props for the Container component, extending standard div HTML attributes.
type Props = React.HTMLAttributes<HTMLDivElement>;

// Layout wrapper component used to keep content aligned and constrained in width.
export function Container({ className, ...props }: Props) {
  return <div className={cn("container", className)} {...props} />;
}