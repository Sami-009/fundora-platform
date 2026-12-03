import React from 'react';
import { motion } from 'framer-motion';

export const FundoraLogo = ({
  variant = 'full', // 'full' | 'icon' | 'badge'
  dark = false,
  size = 'md', // 'sm' | 'md' | 'lg'
  showTagline = false,
  className = '',
}) => {
  const sizeMap = {
    sm: { icon: 'w-7 h-7', text: 'text-lg', dot: 'w-1.5 h-1.5' },
    md: { icon: 'w-8 h-8', text: 'text-xl', dot: 'w-2 h-2' },
    lg: { icon: 'w-10 h-10', text: 'text-2xl', dot: 'w-2.5 h-2.5' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  const textColor = dark ? 'text-white' : 'text-[#111827]';
  const taglineColor = dark ? 'text-gray-400' : 'text-[#667085]';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Icon Mark Container */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`relative ${currentSize.icon} shrink-0 rounded-xl overflow-hidden shadow-sm flex items-center justify-center`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <defs>
            <linearGradient id="fundoraLogoGrad" x1="6" y1="58" x2="58" y2="6" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="55%" stopColor="#4F46E5" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient id="fundoraLogoWing" x1="18" y1="18" x2="46" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          {/* Squircle Background */}
          <rect width="64" height="64" rx="16" fill={dark ? '#1E293B' : '#0F172A'} />
          <rect x="1" y="1" width="62" height="62" rx="15" fill="none" stroke="white" strokeOpacity={dark ? '0.12' : '0.08'} strokeWidth="1.5" />

          {/* Upward Growth Primary Spine: Continuous modern 'F' trajectory */}
          <path
            d="M19 46V22C19 18.134 22.134 15 26 15H43C45.2091 15 47 16.7909 47 19C47 21.2091 45.2091 23 43 23H27V46C27 48.2091 25.2091 50 23 50C20.7909 50 19 48.2091 19 46Z"
            fill="url(#fundoraLogoGrad)"
          />
          
          {/* Forward connection bridge (founder to investor) */}
          <path
            d="M26 30H39C41.2091 30 43 31.7909 43 34C43 36.2091 41.2091 38 39 38H26V30Z"
            fill="url(#fundoraLogoWing)"
          />

          {/* Intelligence convergence node */}
          <circle cx="45" cy="19" r="4.5" fill="#38BDF8" />
          <circle cx="45" cy="19" r="2" fill="#FFFFFF" />
        </svg>
      </motion.div>

      {/* Wordmark (if not icon-only) */}
      {variant !== 'icon' && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={`font-bold ${currentSize.text} tracking-tight ${textColor} leading-none`}>
              Fundora
            </span>
          </div>

          {showTagline && (
            <span className={`text-[11px] font-medium ${taglineColor} tracking-tight mt-0.5`}>
              Fundraising, Reimagined.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
