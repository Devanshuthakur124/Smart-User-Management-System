export default function BrandLogo({ size = 36, showWordmark = true, light = false }) {
  return (
    <div className="brand-logo" style={{ color: light ? '#ffffff' : undefined }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="brand-svg"
      >
        <defs>
          <linearGradient id="sumsShieldUsersGrad" x1="6" y1="8" x2="58" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>

        {/* Rounded dark badge so the glowing cyan-violet mark pops on both Light & Dark themes */}
        <rect width="64" height="64" rx="16" fill="#0b0d17" />

        {/* Left user */}
        <circle cx="17" cy="24" r="5" fill="url(#sumsShieldUsersGrad)" />
        <path
          d="M8.5 39.5C8.5 34.8 12.2 31.5 17 31.5C19.2 31.5 21.1 32.2 22.6 33.4"
          fill="url(#sumsShieldUsersGrad)"
        />

        {/* Right user */}
        <circle cx="47" cy="24" r="5" fill="url(#sumsShieldUsersGrad)" />
        <path
          d="M41.4 33.4C42.9 32.2 44.8 31.5 47 31.5C51.8 31.5 55.5 34.8 55.5 39.5H41.4"
          fill="url(#sumsShieldUsersGrad)"
        />

        {/* Center primary user */}
        <circle cx="32" cy="19.5" r="6.8" fill="url(#sumsShieldUsersGrad)" />
        <path
          d="M19.5 41C19.5 34.4 25.1 29.5 32 29.5C38.9 29.5 44.5 34.4 44.5 41H19.5Z"
          fill="url(#sumsShieldUsersGrad)"
        />

        {/* Shield cutout + gradient border */}
        <path
          d="M32 32.5L43 37V44.2C43 50.6 38.3 55.8 32 57.5C25.7 55.8 21 50.6 21 44.2V37L32 32.5Z"
          fill="#0b0d17"
          stroke="url(#sumsShieldUsersGrad)"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* White padlock inside shield */}
        <path
          d="M28.8 43.2V41.3C28.8 39.5 30.2 38.1 32 38.1C33.8 38.1 35.2 39.5 35.2 41.3V43.2"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <rect x="27" y="43" width="10" height="7.6" rx="2" fill="#ffffff" />
        <circle cx="32" cy="46.4" r="1.1" fill="#0b0d17" />
      </svg>

      {showWordmark && (
        <span style={{ fontWeight: 800, letterSpacing: '-0.02em', fontSize: '1.12rem' }}>
          SUMS
        </span>
      )}
    </div>
  );
}
