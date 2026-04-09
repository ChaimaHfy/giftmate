import { cn } from "../../utils/cn";

// Props for the Section component, extending generic HTML element attributes.
type Props = React.HTMLAttributes<HTMLElement> & {
  // Allows rendering the section with a different semantic HTML tag.
  as?: "section" | "main" | "div";
};

// Reusable layout section component with configurable HTML tag support.
export function Section({ as = "section", className, ...props }: Props) {
  // Select the HTML tag to render based on the "as" prop.
  const Tag = as;

  return <Tag className={cn("section", className)} {...props} />;
}