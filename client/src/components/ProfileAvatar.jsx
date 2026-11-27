import React, { useId } from 'react';

export const AVATAR_THEMES = [
  { id: 'forest', label: 'Forest', colors: ['#244c3c', '#5b9a70', '#e6cb81'] },
  { id: 'sunrise', label: 'Sunrise', colors: ['#693e36', '#d98255', '#f3c46b'] },
  { id: 'river', label: 'River', colors: ['#174963', '#3a9ba1', '#b5e5d7'] },
  { id: 'orchid', label: 'Orchid', colors: ['#57395e', '#a76b9f', '#f0c7a2'] },
];

export function ProfileAvatar({ name = '', theme = 'forest', size = 72 }) {
  const gradientId = useId().replace(/:/g, '');
  const palette = AVATAR_THEMES.find((item) => item.id === theme) || AVATAR_THEMES[0];
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '?';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role="img"
      aria-label={`${name || 'User'}'s generated profile avatar`}
      style={{ flex: '0 0 auto', borderRadius: '50%' }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.colors[0]} />
          <stop offset="65%" stopColor={palette.colors[1]} />
          <stop offset="100%" stopColor={palette.colors[2]} />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="48" fill={`url(#${gradientId})`} />
      <circle cx="71" cy="23" r="13" fill="#fff" opacity=".18" />
      <path d="M0 68 20 48l14 12 19-25 20 25 11-11 12 13v34H0Z" fill="#102f2d" opacity=".36" />
      <circle cx="48" cy="45" r="25" fill="#fff" opacity=".14" />
      <text
        x="48"
        y="54"
        textAnchor="middle"
        fill="#fffdf3"
        fontFamily="Arial, sans-serif"
        fontSize="22"
        fontWeight="700"
      >
        {initials}
      </text>
      <circle cx="76" cy="74" r="12" fill="#f6d47f" />
      <text
        x="76"
        y="79"
        textAnchor="middle"
        fill="#624a20"
        fontFamily="Arial, sans-serif"
        fontSize="15"
        fontWeight="700"
      >
        ₹
      </text>
    </svg>
  );
}
