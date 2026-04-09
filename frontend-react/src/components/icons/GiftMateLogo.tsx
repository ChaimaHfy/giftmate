// src/components/icons/GiftMateLogo.tsx
// Inline SVG logo (gift box + handwritten wordmark with extra spacing)

type Props = {
  size?: number;
  wordmark?: string;
};

export function GiftMateLogo({ size = 72, wordmark = "GiftMate" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 140"
      fill="none"
      aria-label="GiftMate logo"
      role="img"
    >
      {/* Box (moved up to create room for the wordmark) */}
      <rect
        x="22"
        y="14"
        width="76"
        height="58"
        rx="14"
        stroke="currentColor"
        strokeWidth="6"
      />

      {/* Lid */}
      <path
        d="M26 22c10-12 58-12 68 0"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Ribbon vertical */}
      <path
        d="M60 14v58"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Ribbon horizontal */}
      <path
        d="M22 40h76"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Bow */}
      <path
        d="M60 14c-10-10-26-6-26 6 0 10 14 12 26 6"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M60 14c10-10 26-6 26 6 0 10-14 12-26 6"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Small heart */}
      <path
        d="M60 62c-8-6-14-10-14-16 0-4 3-7 7-7 3 0 5 2 7 4 2-2 4-4 7-4 4 0 7 3 7 7 0 6-6 10-14 16Z"
        fill="currentColor"
        opacity="0.18"
      />

      {/* Handwritten wordmark (bigger + more gap) */}
      <text
        x="60"
        y="128"
        textAnchor="middle"
        fontFamily="'Dancing Script', cursive"
        fontSize="30"
        fill="currentColor"
        opacity="0.95"
      >
        {wordmark}
      </text>
    </svg>
  );
}