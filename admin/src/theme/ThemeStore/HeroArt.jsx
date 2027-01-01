/* =========================================================
   Hero illustration (inline SVG)
   ========================================================= */
export function HeroArt() {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 966 460"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ts-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a47a68" />
          <stop offset=".55" stopColor="#c2917a" />
          <stop offset="1" stopColor="#b4715c" />
        </linearGradient>
        <linearGradient id="ts-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b7d7a" />
          <stop offset="1" stopColor="#1e4a4d" />
        </linearGradient>
      </defs>
      <rect width="966" height="460" fill="url(#ts-sky)" />
      <circle cx="428" cy="20" r="48" fill="#b79482" opacity=".7" />
      <circle cx="428" cy="20" r="34" fill="#d6c3bb" />
      <path
        d="M560 90c60-8 80-70 150-80 50 10 70 50 110 70 60 10 100-20 146-30v90H560z"
        fill="#b9988b"
        opacity=".75"
      />
      <path
        d="M0 120c60-10 100 20 150 10 60-12 90 30 150 28 80-2 190 20 270 18 40 0 80 6 140 4v-30c-100 0-160-6-260-8-120-3-150-30-250-30C140 112 60 98 0 120z"
        fill="#c4a193"
        opacity=".75"
      />
      <path
        d="M0 80l90-12 20 40 10 90c10 40 60 40 110 60 40 15 90 20 130 50H0z"
        fill="#5f6469"
      />
      <path
        d="M0 98c40 8 70 4 95-14l22-18 50 70c10 60 90 70 160 120H0z"
        fill="#707479"
      />
      <path
        d="M120 38c30-30 60 20 70 70 12 50 100 70 130 120 20 40 90 70 140 70H210c-40-30-90-40-90-100z"
        fill="#7a7d80"
        opacity=".9"
      />
      <path
        d="M740 232c40-60 100-120 150-120 40 0 76 70 76 70v70H740z"
        fill="#7d8084"
      />
      <path
        d="M520 232c60-60 120-110 190-100 60 10 80 50 100 100z"
        fill="#868a8d"
      />
      <path
        d="M500 232c70-30 150-30 220-10v20H500z"
        fill="#6e7a7a"
        opacity=".5"
      />
      <path d="M0 232h966v228H0z" fill="url(#ts-lake)" />
      <g fill="#0f4a36">
        <path d="M10 232l14-52 12 22 8-40 12 42 10-24 14 52z" />
        <path d="M60 232l10-30 10-20 10 30 10-24 10 44z" />
        <path d="M200 232l8-26 10-30 10 36 8-18 10 38z" />
        <path d="M300 232l6-28 10-18 8 30 8-16 8 32z" />
        <path d="M730 232l10-30 12 6 8-24 12 34 10-20 12 34z" />
        <path d="M860 232l12-34 12 14 10-46 14 40 12-28 14 54z" />
        <path d="M900 232l8-30 10-30 12 40 10-24 12 44z" />
      </g>
      <g fill="#b3523f">
        <path d="M450 40c10-6 24-8 36-2-10 2-18 6-24 12z" />
        <path d="M505 78c8-4 20-6 30 0-8 2-14 4-20 8z" />
        <path d="M395 110c6-6 20-10 30-6-8 2-14 6-18 12z" />
        <path d="M335 20c6-3 14-4 22 0-6 1-10 3-14 7z" />
      </g>
      <path
        d="M150 360c60 6 140 8 200 0 20-4 40-12 52-28l-20-16c-90 14-170 20-232 20z"
        fill="#3a2a22"
      />
      <g>
        <path
          d="M610 460c-20-60-5-110 40-135 40-5 80 20 100 60 10 30 20 55 30 75z"
          fill="#0f4a3b"
        />
        <circle cx="656" cy="305" r="30" fill="#8a3a2a" />
        <path
          d="M650 285c-20-10-40 10-34 40 30-10 54-14 70-6 0-20-14-36-36-34z"
          fill="#6d2c22"
        />
        <path
          d="M700 330c40 30 70 70 66 130h-24c-4-50-24-80-52-100z"
          fill="#6d2c22"
        />
        <path
          d="M770 460c-12-70 0-120 60-140 70-15 120 30 130 90l6 50z"
          fill="#8d2f26"
        />
        <path
          d="M790 338c10-8 40-10 60 0l-12 18c-14 6-36 4-48-2z"
          fill="#d9c8bb"
        />
        <circle cx="825" cy="300" r="34" fill="#2b1a17" />
        <path
          d="M800 300c0-34 40-50 66-34 14 10 12 34 2 46-14 8-40 8-68-12z"
          fill="#241714"
        />
        <path
          d="M800 410c8 10 30 14 50 6"
          stroke="#e6d4c6"
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
          opacity=".7"
        />
      </g>
    </svg>
  );
}
