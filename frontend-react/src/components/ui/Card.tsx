import { cn } from "../../utils/cn";

// Shared props for card wrapper components, extending standard div HTML attributes.
type Props = React.HTMLAttributes<HTMLDivElement>;

// Generic card container component used as the outer wrapper.
export function Card({ className, ...props }: Props) {
  return <div className={cn("card", className)} {...props} />;
}

// Inner card content container used to wrap the main body content.
export function CardBody({ className, ...props }: Props) {
  return <div className={cn("card__body", className)} {...props} />;
}