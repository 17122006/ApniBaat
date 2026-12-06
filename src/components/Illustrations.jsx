import React from 'react';

export function LotusLogo({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="petalCenter" x1="32" y1="8" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#7B48A3" />
        </linearGradient>
        <linearGradient id="petalSide" x1="12" y1="18" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="100%" stopColor="#B682D8" />
        </linearGradient>
      </defs>
      {/* Back outer petals */}
      <path
        d="M32 48C20 48 10 39 8 25C18 24 26 30 32 48Z"
        fill="url(#petalSide)"
        opacity="0.88"
      />
      <path
        d="M32 48C44 48 54 39 56 25C46 24 38 30 32 48Z"
        fill="url(#petalSide)"
        opacity="0.88"
      />
      {/* Mid petals */}
      <path
        d="M32 49C22 44 17 31 20 17C28 21 31 33 32 49Z"
        fill="#E794CA"
      />
      <path
        d="M32 49C42 44 47 31 44 17C36 21 33 33 32 49Z"
        fill="#E794CA"
      />
      {/* Center petal */}
      <path
        d="M32 10C38 20 39 36 32 50C25 36 26 20 32 10Z"
        fill="url(#petalCenter)"
      />
      {/* Small floating hearts */}
      <path
        d="M49 12C49 10.6 50.2 9.6 51.5 10.2C52.1 10.5 52.5 11.1 52.5 11.1C52.5 11.1 52.9 10.5 53.5 10.2C54.8 9.6 56 10.6 56 12C56 14 52.5 16 52.5 16C52.5 16 49 14 49 12Z"
        fill="#E05C97"
      />
      <circle cx="13" cy="14" r="2" fill="#C084FC" opacity="0.8" />
    </svg>
  );
}

export function AvatarSinchana({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#F3E5FA" />
      <path d="M12 42C12 34.5 17 30 24 30C31 30 36 34.5 36 42" fill="#B57EDC" />
      <path d="M13 21C13 13.5 18 9 24 9C30 9 35 13.5 35 21V28H13V21Z" fill="#4A2B29" />
      <circle cx="24" cy="21" r="8.5" fill="#F7CDB4" />
      <path d="M15.5 19C17.5 15 21.5 13.5 26 14.5C29 15 31.5 17 32.5 19.5C30 17.5 27 16.5 24 16.5C20.5 16.5 17.5 17.5 15.5 19Z" fill="#4A2B29" />
      <circle cx="21" cy="21" r="1.1" fill="#3B2322" />
      <circle cx="27" cy="21" r="1.1" fill="#3B2322" />
      <path d="M22 24.5C23 25.5 25 25.5 26 24.5" stroke="#C96B6B" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function AvatarDoctor({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#E8F2FF" />
      <path d="M11 43C11 34.5 17 30 24 30C31 30 37 34.5 37 43" fill="#FFFFFF" />
      <path d="M18 31L24 38L30 31" stroke="#7B48A3" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 20C13 12.8 18 8.5 24 8.5C30 8.5 35 12.8 35 20V26H13V20Z" fill="#3A2322" />
      <circle cx="24" cy="20.5" r="8.2" fill="#F3C5AA" />
      <circle cx="21" cy="20.5" r="1.1" fill="#2F1D1C" />
      <circle cx="27" cy="20.5" r="1.1" fill="#2F1D1C" />
      <path d="M21.8 24C23 25.2 25 25.2 26.2 24" stroke="#B85C5C" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="24" cy="39" r="2" fill="#E05C97" />
    </svg>
  );
}

export function WomanFloralIllustration({ compact = false }) {
  const w = compact ? 150 : 250;
  const h = compact ? 115 : 220;
  return (
    <svg width={w} height={h} viewBox="0 0 260 220" fill="none" aria-hidden="true">
      {/* Decorative floral leaves */}
      <ellipse cx="42" cy="140" rx="22" ry="8" transform="rotate(-35 42 140)" fill="#C9A8EA" opacity="0.55" />
      <ellipse cx="215" cy="135" rx="24" ry="8" transform="rotate(32 215 135)" fill="#C9A8EA" opacity="0.55" />
      <circle cx="52" cy="70" r="16" fill="#F9B8D5" opacity="0.65" />
      <circle cx="52" cy="70" r="5" fill="#FCE7F3" />
      <circle cx="212" cy="76" r="14" fill="#F9B8D5" opacity="0.6" />
      <circle cx="212" cy="76" r="4" fill="#FCE7F3" />
      <circle cx="88" cy="36" r="7" fill="#E9D5FF" />
      <circle cx="176" cy="34" r="6" fill="#FBCFE8" />
      {/* Floating hearts */}
      <path d="M196 48C196 45.8 198 44.3 200 45.3C201 45.8 201.5 46.7 201.5 46.7C201.5 46.7 202 45.8 203 45.3C205 44.3 207 45.8 207 48C207 51.2 201.5 54.5 201.5 54.5C201.5 54.5 196 51.2 196 48Z" fill="#EC4899" opacity="0.7" />
      {/* Flowing hair */}
      <path d="M74 110C74 62 100 42 130 42C160 42 186 62 186 110C186 146 172 174 162 186H98C88 174 74 146 74 110Z" fill="#5D3532" />
      {/* Shoulders & pastel top */}
      <path d="M76 205C82 168 102 152 130 152C158 152 178 168 184 205H76Z" fill="#FCE7F3" />
      <path d="M112 152C118 164 142 164 148 152" stroke="#F472B6" strokeWidth="3" strokeLinecap="round" />
      {/* Neck & Face */}
      <rect x="119" y="128" width="22" height="28" rx="10" fill="#F6C8AE" />
      <circle cx="130" cy="100" r="34" fill="#F9D2BC" />
      {/* Hair bangs */}
      <path d="M96 92C102 68 124 62 146 66C160 69 166 84 164 96C155 82 136 78 120 82C108 85 100 90 96 92Z" fill="#5D3532" />
      {/* Gentle closed eyes & smile */}
      <path d="M113 102C116 105 121 105 124 102" stroke="#4B2C2A" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M137 102C140 105 145 105 148 102" stroke="#4B2C2A" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="112" cy="111" rx="6" ry="3.5" fill="#F4A5B8" opacity="0.55" />
      <ellipse cx="148" cy="111" rx="6" ry="3.5" fill="#F4A5B8" opacity="0.55" />
      <path d="M124 118C128 122 133 122 137 118" stroke="#C96B6B" strokeWidth="2.4" strokeLinecap="round" />
      {/* Pink flower held in hand */}
      <path d="M150 185C154 165 162 148 168 134" stroke="#6B9E78" strokeWidth="3" strokeLinecap="round" />
      <circle cx="170" cy="126" r="14" fill="#F472B6" />
      <circle cx="161" cy="120" r="8" fill="#F9A8D4" />
      <circle cx="179" cy="120" r="8" fill="#F9A8D4" />
      <circle cx="170" cy="126" r="5" fill="#FDE68A" />
      <ellipse cx="146" cy="182" rx="14" ry="9" fill="#F9D2BC" />
    </svg>
  );
}

export function CycleCalendarIllustration({ onTrack = true }) {
  return (
    <svg width="175" height="165" viewBox="0 0 180 170" fill="none" aria-hidden="true">
      {/* Sparkles */}
      <circle cx="24" cy="36" r="4" fill="#F9A8D4" />
      <circle cx="158" cy="32" r="5" fill="#C4B5FD" />
      <circle cx="154" cy="138" r="3.5" fill="#F9A8D4" />
      {/* Calendar shadow */}
      <rect x="26" y="34" width="128" height="114" rx="20" fill="#E9D8FD" opacity="0.55" />
      {/* Calendar body */}
      <rect x="22" y="28" width="128" height="114" rx="20" fill="#FFFFFF" stroke="#D8B4FE" strokeWidth="2.5" />
      {/* Calendar top bar */}
      <path d="M22 48C22 36.95 30.95 28 42 28H130C141.05 28 150 36.95 150 48V60H22V48Z" fill="#DFC3FA" />
      {/* Binding rings */}
      <rect x="46" y="18" width="10" height="22" rx="5" fill="#9D68C9" />
      <rect x="81" y="18" width="10" height="22" rx="5" fill="#9D68C9" />
      <rect x="116" y="18" width="10" height="22" rx="5" fill="#9D68C9" />
      {/* Calendar grid cells */}
      <rect x="38" y="74" width="18" height="14" rx="4" fill="#F3E8FF" />
      <rect x="64" y="74" width="18" height="14" rx="4" fill="#F3E8FF" />
      <rect x="90" y="74" width="18" height="14" rx="4" fill="#F3E8FF" />
      <rect x="116" y="74" width="18" height="14" rx="4" fill="#F3E8FF" />
      {/* Droplets row */}
      {[47, 73, 99, 125].map((cx, idx) => (
        <path
          key={cx}
          d={`M${cx} 98C${cx} 98 ${cx - 7} 107 ${cx - 7} 112C${cx - 7} 115.8 ${cx - 3.8} 119 ${cx} 119C${cx + 3.8} 119 ${cx + 7} 115.8 ${cx + 7} 112C${cx + 7} 107 ${cx} 98 ${cx} 98Z`}
          fill={idx < 3 ? (onTrack ? '#E05C97' : '#D94668') : '#F49AC2'}
        />
      ))}
      <rect x="38" y="126" width="44" height="7" rx="3.5" fill="#EDE9FE" />
      <rect x="90" y="126" width="44" height="7" rx="3.5" fill="#FCE7F3" />
    </svg>
  );
}

export function HealthyBowlIllustration() {
  return (
    <svg width="240" height="210" viewBox="0 0 240 210" fill="none" aria-hidden="true">
      <circle cx="120" cy="108" r="92" fill="#F4E9FC" />
      {/* Wooden bowl */}
      <circle cx="120" cy="108" r="78" fill="#D9A97C" stroke="#B77E4D" strokeWidth="4" />
      <circle cx="120" cy="108" r="68" fill="#FFFDF9" />
      {/* Salad greens */}
      <circle cx="88" cy="96" r="24" fill="#7BC96F" />
      <circle cx="76" cy="112" r="18" fill="#59B34D" />
      {/* Warm grains / oats */}
      <circle cx="128" cy="130" r="26" fill="#F3D8A8" />
      <circle cx="122" cy="126" r="3" fill="#B57A42" />
      <circle cx="136" cy="134" r="3" fill="#B57A42" />
      <circle cx="128" cy="142" r="2.5" fill="#B57A42" />
      {/* Berries */}
      <circle cx="144" cy="86" r="11" fill="#E24E7B" />
      <circle cx="158" cy="100" r="10" fill="#E24E7B" />
      <circle cx="136" cy="102" r="8" fill="#7C3AED" />
      <circle cx="151" cy="113" r="6" fill="#5B21B6" />
      {/* Avocado slices */}
      <ellipse cx="102" cy="76" rx="16" ry="9" transform="rotate(-22 102 76)" fill="#A3E635" />
      <ellipse cx="114" cy="68" rx="14" ry="8" transform="rotate(-10 114 68)" fill="#84CC16" />
      {/* Yogurt center */}
      <circle cx="114" cy="108" r="16" fill="#FFFFFF" stroke="#F1E8FA" strokeWidth="2" />
      <circle cx="114" cy="108" r="4" fill="#F472B6" />
      {/* Little leaves */}
      <circle cx="40" cy="40" r="6" fill="#F9A8D4" opacity="0.6" />
      <circle cx="204" cy="46" r="7" fill="#C4B5FD" opacity="0.7" />
    </svg>
  );
}

export function DoctorConsultIllustration() {
  return (
    <svg width="240" height="205" viewBox="0 0 250 210" fill="none" aria-hidden="true">
      {/* Background aura */}
      <circle cx="130" cy="116" r="82" fill="#F3EAFC" />
      {/* Speech bubble */}
      <rect x="20" y="20" width="138" height="46" rx="16" fill="#FFFFFF" stroke="#DEC9F5" strokeWidth="2" />
      <path d="M126 66L138 78L138 64" fill="#FFFFFF" />
      <text x="89" y="40" textAnchor="middle" fill="#5A2675" fontSize="11.5" fontWeight="700">
        We&apos;re here
      </text>
      <text x="89" y="55" textAnchor="middle" fill="#7B48A3" fontSize="11.5" fontWeight="700">
        to help you ♡
      </text>
      {/* Doctor hair */}
      <path d="M126 96C126 70 144 56 164 56C184 56 202 70 202 96V128H126V96Z" fill="#4B2B29" />
      {/* White coat */}
      <path d="M116 186C120 150 138 138 164 138C190 138 208 150 212 186H116Z" fill="#FFFFFF" stroke="#E2D4F5" strokeWidth="2" />
      <path d="M148 138L164 166L180 138" fill="#E9D8FD" />
      {/* Stethoscope */}
      <path d="M144 142C144 162 152 172 164 172C176 172 184 162 184 142" stroke="#7B48A3" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="164" cy="175" r="5" fill="#E05C97" />
      {/* Face */}
      <circle cx="164" cy="96" r="24" fill="#F5C8AE" />
      <circle cx="155" cy="96" r="2.2" fill="#3B2322" />
      <circle cx="173" cy="96" r="2.2" fill="#3B2322" />
      <path d="M158 106C162 110 166 110 170 106" stroke="#C96B6B" strokeWidth="2.2" strokeLinecap="round" />
      {/* Laptop */}
      <path d="M98 168H154L162 192H90L98 168Z" fill="#C4B5FD" />
      <rect x="86" y="191" width="84" height="7" rx="3.5" fill="#9F80D9" />
    </svg>
  );
}
