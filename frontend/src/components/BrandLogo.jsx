export default function BrandLogo({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="AG Logo"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="agBrandGrad" x1="6" y1="8" x2="58" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#C084FC" />
        </linearGradient>
      </defs>
      <path
        d="M11 49L22.5 15H29.5L34.5 30M15.8 39H29.5"
        stroke="url(#agBrandGrad)"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M52.5 23.5C50.4 18.8 46.2 15.5 40.8 15.5C33.2 15.5 28.5 22 28.5 32C28.5 42 33.4 48.5 41.4 48.5C47.8 48.5 52.5 44.3 52.5 37.2V33H42"
        stroke="url(#agBrandGrad)"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
