// Premium custom SVG icons for DABT landing page
// Clean 3D-style professional illustrations

export function DashboardIllustration({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Dashboard mockup with 3D depth */}
      <g filter="url(#shadow1)">
        <rect x="40" y="40" width="320" height="220" rx="24" fill="url(#grad1)" />
        <rect x="40" y="40" width="320" height="220" rx="24" stroke="url(#stroke1)" strokeWidth="3" />
      </g>
      
      {/* Header bar */}
      <rect x="60" y="60" width="280" height="40" rx="12" fill="white" fillOpacity="0.9" />
      <circle cx="80" cy="80" r="8" fill="#A855F7" />
      <rect x="100" y="72" width="120" height="8" rx="4" fill="#E9D5FF" />
      <rect x="100" y="84" width="80" height="6" rx="3" fill="#DDD6FE" />
      
      {/* Cards */}
      <g filter="url(#shadow2)">
        <rect x="60" y="120" width="130" height="80" rx="16" fill="url(#cardGrad1)" />
        <circle cx="85" cy="145" r="12" fill="white" fillOpacity="0.3" />
        <rect x="105" y="138" width="60" height="6" rx="3" fill="white" fillOpacity="0.8" />
        <rect x="105" y="148" width="40" height="4" rx="2" fill="white" fillOpacity="0.6" />
      </g>
      
      <g filter="url(#shadow2)">
        <rect x="210" y="120" width="130" height="80" rx="16" fill="url(#cardGrad2)" />
        <circle cx="235" cy="145" r="12" fill="white" fillOpacity="0.3" />
        <rect x="255" y="138" width="60" height="6" rx="3" fill="white" fillOpacity="0.8" />
        <rect x="255" y="148" width="40" height="4" rx="2" fill="white" fillOpacity="0.6" />
      </g>
      
      <defs>
        <linearGradient id="grad1" x1="40" y1="40" x2="360" y2="260" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F3E8FF" />
          <stop offset="1" stopColor="#E9D5FF" />
        </linearGradient>
        <linearGradient id="stroke1" x1="40" y1="40" x2="360" y2="260" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A855F7" />
          <stop offset="1" stopColor="#C084FC" />
        </linearGradient>
        <linearGradient id="cardGrad1" x1="60" y1="120" x2="190" y2="200" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A855F7" />
          <stop offset="1" stopColor="#9333EA" />
        </linearGradient>
        <linearGradient id="cardGrad2" x1="210" y1="120" x2="340" y2="200" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBBF24" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
        <filter id="shadow1" x="30" y="35" width="340" height="240" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="5" />
          <feOffset dy="5" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix values="0 0 0 0 0.65 0 0 0 0 0.33 0 0 0 0 0.97 0 0 0 0.2 0" />
        </filter>
        <filter id="shadow2" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="3" />
          <feOffset dy="2" />
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.15 0" />
        </filter>
      </defs>
    </svg>
  );
}

export function ShieldCheckIllustration({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g filter="url(#shieldShadow)">
        <path d="M100 20L170 55V105C170 145 140 175 100 190C60 175 30 145 30 105V55L100 20Z" fill="url(#shieldGrad)" />
        <path d="M100 20L170 55V105C170 145 140 175 100 190C60 175 30 145 30 105V55L100 20Z" stroke="url(#shieldStroke)" strokeWidth="3" />
      </g>
      <path d="M75 100L92 117L128 81" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="shieldGrad" x1="30" y1="20" x2="170" y2="190" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9333EA" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="shieldStroke" x1="30" y1="20" x2="170" y2="190" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A855F7" />
          <stop offset="1" stopColor="#9333EA" />
        </linearGradient>
        <filter id="shieldShadow" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="4" />
          <feOffset dy="4" />
          <feColorMatrix values="0 0 0 0 0.58 0 0 0 0 0.2 0 0 0 0 0.92 0 0 0 0.25 0" />
        </filter>
      </defs>
    </svg>
  );
}

export function AlertSystemIllustration({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g filter="url(#alertShadow)">
        <path d="M100 30L175 160H25L100 30Z" fill="url(#alertGrad)" />
        <path d="M100 30L175 160H25L100 30Z" stroke="url(#alertStroke)" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <rect x="95" y="80" width="10" height="40" rx="5" fill="white" />
      <circle cx="100" cy="138" r="7" fill="white" />
      <defs>
        <linearGradient id="alertGrad" x1="25" y1="30" x2="175" y2="160" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F59E0B" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="alertStroke" x1="25" y1="30" x2="175" y2="160" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBBF24" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
        <filter id="alertShadow" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="4" />
          <feOffset dy="4" />
          <feColorMatrix values="0 0 0 0 0.96 0 0 0 0 0.62 0 0 0 0 0.04 0 0 0 0.25 0" />
        </filter>
      </defs>
    </svg>
  );
}
