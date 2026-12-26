export function FlowWaves({ variant = 'hero' }: { variant?: 'hero' | 'section' }) {
  if (variant === 'section') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
        <div
          className="live-silk-a absolute -left-24 -right-24 top-0 h-full opacity-75"
          style={{
            background:
              'radial-gradient(ellipse 55% 75% at 30% 60%, rgba(214,193,163,0.48), transparent 70%), radial-gradient(ellipse 45% 65% at 78% 40%, rgba(190,213,207,0.45), transparent 70%)',
          }}
        />
        <svg
          viewBox="0 0 1440 260"
          fill="none"
          preserveAspectRatio="none"
          className="live-silk-b absolute inset-0 w-full h-full"
        >
          <path
            d="M-80 210C240 60 520 270 860 120C1140 0 1340 160 1520 90"
            stroke="url(#secRibbonGrad)"
            strokeWidth="36"
            strokeLinecap="round"
            opacity="0.55"
          />
          <defs>
            <linearGradient id="secRibbonGrad" x1="0" y1="0" x2="1440" y2="260" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EADBC8" />
              <stop offset="50%" stopColor="#F8F1E7" />
              <stop offset="100%" stopColor="#DFD0BC" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
      {/* Ambient shifting warm silk aurora orbs */}
      <div
        className="live-aura absolute -top-32 right-[-10%] w-[62vw] h-[62vw] max-w-[780px] max-h-[780px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(226, 200, 165, 0.55) 0%, rgba(242, 232, 217, 0.28) 50%, transparent 72%)',
        }}
      />
      <div
        className="live-silk-b absolute -bottom-40 left-[-8%] w-[52vw] h-[52vw] max-w-[660px] max-h-[660px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(191, 216, 210, 0.48) 0%, rgba(226, 237, 234, 0.22) 55%, transparent 75%)',
        }}
      />

      {/* Sculptural Flowing Champagne Silk Ribbons (matching reference live wallpaper feel) */}
      <svg
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="live-silk-a absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="silkRibbon1" x1="0" y1="680" x2="1440" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E4CEB5" stopOpacity="0.82" />
            <stop offset="35%" stopColor="#F5EBE0" stopOpacity="0.92" />
            <stop offset="68%" stopColor="#DFC6AA" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#F0E4D5" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="silkRibbon2" x1="1440" y1="0" x2="180" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D8C2A8" stopOpacity="0.62" />
            <stop offset="50%" stopColor="#EFE4D7" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#CBDCD7" stopOpacity="0.52" />
          </linearGradient>
        </defs>

        <path
          d="M-120 670C90 360 360 440 560 560C760 680 990 730 1210 560C1380 430 1490 350 1560 300"
          stroke="url(#silkRibbon1)"
          strokeWidth="64"
          strokeLinecap="round"
        />
        <path
          d="M-100 670C110 360 380 440 580 560C780 680 1010 730 1230 560C1400 430 1510 350 1580 300"
          stroke="#FFFFFF"
          strokeOpacity="0.48"
          strokeWidth="2"
        />
        <path
          d="M900 -90C760 170 960 280 1160 250C1360 220 1480 280 1580 360"
          stroke="url(#silkRibbon2)"
          strokeWidth="52"
          strokeLinecap="round"
        />
        <path
          d="M915 -90C775 170 975 280 1175 250C1375 220 1495 280 1595 360"
          stroke="#FFFFFF"
          strokeOpacity="0.5"
          strokeWidth="1.5"
        />
      </svg>

      {/* Subtle secondary counter-drifting veil line */}
      <svg
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="live-silk-b absolute inset-0 w-full h-full opacity-60"
      >
        <path
          d="M-60 250C240 160 440 310 740 205C1040 100 1260 180 1520 65"
          stroke="#C9B093"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
