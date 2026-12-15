export function SkillSwapLogo({ className = 'h-10 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`animate-infinity-pulse transition-transform duration-300 group-hover:scale-105 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="skillswap-grad-a" x1="8" y1="42" x2="88" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
        <linearGradient id="skillswap-grad-b" x1="12" y1="12" x2="86" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4338CA" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>

      {/* Left Loop Ribbon + Top Arrowhead */}
      <path
        d="M47.5 29.5 C43.5 38.5, 36.5 45.5, 27 45.5 C16.5 45.5, 8.5 37.7, 8.5 28 C8.5 18.3, 16.5 10.5, 27 10.5 C32.2 10.5, 36.8 12.5, 40.2 15.8"
        stroke="url(#skillswap-grad-a)"
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <path
        d="M36 18.5 L45.5 19.5 L42.5 10.5 Z"
        fill="url(#skillswap-grad-a)"
      />

      {/* Right Loop Ribbon + Bottom Arrowhead */}
      <path
        d="M47.5 29.5 C51.5 19.5, 59 10.5, 69 10.5 C79.5 10.5, 87.5 18.3, 87.5 28 C87.5 37.7, 79.5 45.5, 69 45.5 C63.5 45.5, 58.6 43.3, 55.2 39.8"
        stroke="url(#skillswap-grad-b)"
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <path
        d="M59.5 37.2 L50 36.2 L53 45.2 Z"
        fill="url(#skillswap-grad-b)"
      />

      {/* Left Clock Ticks */}
      <g stroke="url(#skillswap-grad-a)" strokeWidth="1.5" strokeLinecap="round" opacity="0.85">
        <line x1="27" y1="16.5" x2="27" y2="18.8" />
        <line x1="27" y1="37.2" x2="27" y2="39.5" />
        <line x1="15.5" y1="28" x2="17.8" y2="28" />
        <line x1="36.2" y1="28" x2="38.5" y2="28" />
        <line x1="18.9" y1="19.9" x2="20.5" y2="21.5" />
        <line x1="33.5" y1="34.5" x2="35.1" y2="36.1" />
        <line x1="35.1" y1="19.9" x2="33.5" y2="21.5" />
        <line x1="20.5" y1="34.5" x2="18.9" y2="36.1" />
      </g>

      {/* Animated Clock Hands */}
      <line
        x1="27"
        y1="28"
        x2="27"
        y2="20.5"
        stroke="#312E81"
        className="animate-clock-minute dark:stroke-indigo-200"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <line
        x1="27"
        y1="28"
        x2="33.2"
        y2="28"
        stroke="#0284C7"
        className="animate-clock-hour dark:stroke-cyan-300"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="27" cy="28" r="2" fill="#2563EB" className="dark:fill-cyan-300" />

      {/* Animated Graduation Cap in Right Loop */}
      <g className="animate-float-cap">
        <path
          d="M58 26.5 L69 21.2 L80 26.5 L69 31.8 Z"
          fill="url(#skillswap-grad-a)"
        />
        <path
          d="M62.2 29.2 V33.8 C62.2 35.5, 65.2 37, 69 37 C72.8 37, 75.8 35.5, 75.8 33.8 V29.2 L69 32.5 Z"
          fill="url(#skillswap-grad-b)"
        />
        <line
          x1="78"
          y1="27.3"
          x2="78"
          y2="34.2"
          stroke="#06B6D4"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="78" cy="34.8" r="1.3" fill="#06B6D4" />
      </g>
    </svg>
  );
}
