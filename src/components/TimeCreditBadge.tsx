export function TimeCreditIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <span
      className={`perspective-1000 inline-flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-hourglass-tilt h-full w-full"
      >
        <defs>
          <linearGradient id="tc-hourglass-grad" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        {/* Top & Bottom Hourglass Caps */}
        <path
          d="M6.5 3.5H17.5M6.5 20.5H17.5"
          stroke="url(#tc-hourglass-grad)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Hourglass Glass Silhouette */}
        <path
          d="M8 3.5V7.2C8 9.2 10.2 10.9 12 12C13.8 10.9 16 9.2 16 7.2V3.5M8 20.5V16.8C8 14.8 10.2 13.1 12 12C13.8 13.1 16 14.8 16 16.8V20.5"
          stroke="url(#tc-hourglass-grad)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Flowing Time-Credit Sand */}
        <path
          d="M10 18.5H14L12 15.2L10 18.5Z"
          fill="url(#tc-hourglass-grad)"
          opacity="0.9"
        />
        <circle cx="12" cy="8.2" r="1.2" fill="#06B6D4" />
      </svg>
    </span>
  );
}
