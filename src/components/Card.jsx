"use client";

export default function Card({ children, className = "", wide = false }) {
  return (
    <main
      className={[
        "relative z-10 w-full mx-auto",
        "bg-gradient-to-b from-paper to-paper-2",
        "rounded-[20px] border-0",
        "shadow-[8px_8px_0_rgba(0,0,0,0.6),0_20px_60px_rgba(0,0,0,0.4)]",
        "px-7 py-7 text-ink",
        "rotate-[-0.3deg]",
        "animate-floaty animate-card-warp",
        "overflow-hidden card-grain",
        wide ? "max-w-2xl" : "max-w-[520px]",
        className,
      ].join(" ")}
    >
      {/* Animated SVG frame */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 520 640"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="wobble" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="1" seed="2" stitchTiles="stitch" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.9" xChannelSelector="R" yChannelSelector="G">
              <animate attributeName="scale" dur="5.4s" values="0.8;1.15;0.8" repeatCount="indefinite" />
            </feDisplacementMap>
          </filter>
        </defs>
        <path className="frame-stroke">
          <animate
            attributeName="d"
            dur="6.2s"
            repeatCount="indefinite"
            values="M18,42 Q18,18 42,18 L478,18 Q502,18 502,42 L502,598 Q502,622 478,622 L42,622 Q18,622 18,598 Z;M20,40 Q18,18 44,20 L476,18 Q504,18 500,44 L502,596 Q502,624 476,620 L44,622 Q16,620 20,594 Z;M18,42 Q18,18 42,18 L478,18 Q502,18 502,42 L502,598 Q502,622 478,622 L42,622 Q18,622 18,598 Z"
          />
        </path>
      </svg>

      {/* Corner star */}
      <svg
        className="absolute top-[16px] right-[20px] w-[48px] h-[48px] pointer-events-none animate-twinkle drop-shadow-[3px_3px_0_rgba(0,0,0,0.3)]"
        viewBox="0 0 64 64"
        aria-hidden="true"
      >
        <ellipse className="star-saturn" cx="33" cy="28" rx="26" ry="12" />
        <path className="star-sparkle" d="M32 8l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" />
        <path className="star-sparkle" d="M50 18l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" transform="translate(-7 10)" />
      </svg>

      <div className="relative z-10">{children}</div>
    </main>
  );
}
