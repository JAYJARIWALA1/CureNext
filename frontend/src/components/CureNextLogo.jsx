import React from 'react';

const CureNextLogo = ({ className = '', compact = false }) => (
  <span className={`cure-next-logo ${compact ? 'cure-next-logo-compact' : ''} ${className}`.trim()} role="img" aria-label="CureNext">
    <svg className="cure-next-logo-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="cure-next-heart-gradient" x1="7" y1="5" x2="41" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1675d1" />
          <stop offset="1" stopColor="#0f9b91" />
        </linearGradient>
      </defs>
      <path d="M24 40.5S7.5 30.1 7.5 17.9C7.5 11.9 11.8 8 17 8c3.2 0 5.7 1.6 7 4.1C25.3 9.6 27.8 8 31 8c5.2 0 9.5 3.9 9.5 9.9C40.5 30.1 24 40.5 24 40.5Z" fill="url(#cure-next-heart-gradient)" />
      <path d="M12.5 22.8h5.1l2-4.3 3.2 9.3 3.2-6.3 1.9 3.3h7.6" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.1" />
    </svg>
    <span className="cure-next-logo-word"><span>Cure</span><b>Next</b></span>
  </span>
);

export default CureNextLogo;
