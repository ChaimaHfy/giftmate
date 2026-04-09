// Shared props for all social media icon components.
type IconProps = { size?: number };

// Instagram social icon rendered as an SVG component.
export function InstagramIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7.5 2.5h9A5 5 0 0 1 21.5 7.5v9a5 5 0 0 1-5 5h-9a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 16.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M17.3 6.9h.01"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Facebook social icon rendered as an SVG component.
export function FacebookIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 8.5V7.2c0-.9.6-1.2 1.2-1.2h1.3V3.2h-2.2C13 3.2 12 4.5 12 6.7v1.8H10v2.9h2V20.8h3v-9.4h2.3l.4-2.9H15Z"
        fill="currentColor"
      />
    </svg>
  );
}

// YouTube social icon rendered as an SVG component.
export function YouTubeIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 5 12 5 12 5s-6.2 0-7.8.3A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12c0 1.6.1 3.3.4 4.8a2.6 2.6 0 0 0 1.8 1.9C5.8 19 12 19 12 19s6.2 0 7.8-.3a2.6 2.6 0 0 0 1.8-1.9c.3-1.5.4-3.2.4-4.8s-.1-3.3-.4-4.8Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M10.5 9.5 15.5 12l-5 2.5V9.5Z" fill="currentColor" />
    </svg>
  );
}

// LinkedIn social icon rendered as an SVG component.
export function LinkedInIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.8 6.7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM3.2 9h3.2v12H3.2V9Z"
        fill="currentColor"
      />
      <path
        d="M10 9h3.1v1.6h.1c.4-.8 1.6-1.8 3.3-1.8 3.5 0 4.2 2.3 4.2 5.4V21H17.5v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21H10V9Z"
        fill="currentColor"
      />
    </svg>
  );
}