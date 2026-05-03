/**
 * Main Dashboard Loading State - Fast Interactive SVG Animation
 */
'use client';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
      <div className="text-center">
        {/* Animated Logo/Icon - Optimized for speed */}
        <svg
          className="w-20 h-20 mx-auto mb-4"
          viewBox="0 0 100 100"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer rotating circle - faster rotation */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="url(#gradient1)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="70 200"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 50 50"
              to="360 50 50"
              dur="1.2s"
              repeatCount="indefinite"
            />
          </circle>
          
          {/* Inner pulsing circle - faster pulse */}
          <circle
            cx="50"
            cy="50"
            r="30"
            fill="url(#gradient2)"
            opacity="0.3"
          >
            <animate
              attributeName="r"
              values="25;35;25"
              dur="1s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0.3;0.6;0.3"
              dur="1s"
              repeatCount="indefinite"
            />
          </circle>
          
          {/* Center icon - QR code style with faster animation */}
          <g transform="translate(50, 50)">
            <rect x="-12" y="-12" width="8" height="8" fill="#7C3AED" rx="1">
              <animate
                attributeName="opacity"
                values="1;0.3;1"
                dur="0.8s"
                repeatCount="indefinite"
              />
            </rect>
            <rect x="4" y="-12" width="8" height="8" fill="#7C3AED" rx="1">
              <animate
                attributeName="opacity"
                values="0.3;1;0.3"
                dur="0.8s"
                repeatCount="indefinite"
              />
            </rect>
            <rect x="-12" y="4" width="8" height="8" fill="#7C3AED" rx="1">
              <animate
                attributeName="opacity"
                values="0.3;1;0.3"
                dur="0.8s"
                repeatCount="indefinite"
                begin="0.2s"
              />
            </rect>
            <rect x="4" y="4" width="8" height="8" fill="#7C3AED" rx="1">
              <animate
                attributeName="opacity"
                values="1;0.3;1"
                dur="0.8s"
                repeatCount="indefinite"
                begin="0.2s"
              />
            </rect>
          </g>
          
          {/* Gradient definitions */}
          <defs>
            <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
        </svg>
        
        {/* Loading text with faster fade animation */}
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-800">
            <span className="inline-block animate-pulse">Loading</span>
          </h2>
          <p className="text-xs text-slate-500">
            <span className="inline-block" style={{ animation: 'fadeInOut 1s ease-in-out infinite' }}>
              Preparing dashboard...
            </span>
          </p>
        </div>
        
        {/* Progress dots - faster bounce */}
        <div className="flex justify-center gap-1.5 mt-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-purple-500"
              style={{
                animation: `bounce 0.8s ease-in-out infinite`,
                animationDelay: `${i * 0.12}s`,
              }}
            />
          ))}
        </div>
      </div>
      
      <style jsx>{`
        @keyframes fadeInOut {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}
