"use client";

export default function Card({ children, className = "", wide = false }) {
  return (
    <main
      className={[
        "relative z-10 w-full mx-auto",
        "bg-paper",
        "rounded-[18px] border-0",
        "shadow-[10px_10px_0_rgba(0,0,0,0.55),0_18px_55px_rgba(0,0,0,0.35)]",
        "px-7 pt-[34px] pb-7 text-ink",
        "rotate-[-0.4deg]",
        "animate-floaty animate-card-breathe animate-card-warp",
        "card-grain",
        wide ? "max-w-2xl" : "max-w-[540px]",
        className,
      ].join(" ")}
      style={{ filter: "url(#wobble-card)" }}
    >
      {/* Animated SVG hand-drawn frame */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 520 640"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <filter id="wobble" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="2" stitchTiles="stitch" result="noise">
              <animate attributeName="baseFrequency" dur="3.2s" values="0.018;0.032;0.018" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G">
              <animate attributeName="scale" dur="2.6s" values="0.3;1.8;0.3" repeatCount="indefinite" />
            </feDisplacementMap>
          </filter>
          <filter id="wobble-text" x="-4%" y="-8%" width="108%" height="116%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="5" stitchTiles="stitch" result="noise">
              <animate attributeName="baseFrequency" dur="3.2s" values="0.018;0.032;0.018" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G">
              <animate attributeName="scale" dur="2.6s" values="0.3;1.4;0.3" repeatCount="indefinite" />
            </feDisplacementMap>
          </filter>
        </defs>
        <path className="frame-stroke">
          <animate
            attributeName="d"
            dur="3.4s"
            repeatCount="indefinite"
            values="M18,42 Q18,18 42,18 L478,18 Q502,18 502,42 L502,598 Q502,622 478,622 L42,622 Q18,622 18,598 Z;M22,38 Q16,16 46,22 L474,16 Q506,20 498,46 L504,594 Q506,626 474,618 L46,624 Q14,618 22,592 Z;M18,42 Q18,18 42,18 L478,18 Q502,18 502,42 L502,598 Q502,622 478,622 L42,622 Q18,622 18,598 Z"
          />
        </path>
      </svg>

      {/* Corner star — outer g for CSS twinkle, inner g for SVG filter (no conflict) */}
      <svg
        className="absolute top-[18px] right-[22px] w-[52px] h-[52px] pointer-events-none drop-shadow-[3px_3px_0_rgba(0,0,0,0.3)]"
        viewBox="0 0 64 64"
        aria-hidden="true"
      >
        <defs>
          <filter id="wobble-star" x="-14%" y="-14%" width="128%" height="128%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="8" stitchTiles="stitch" result="noise">
              <animate attributeName="baseFrequency" dur="3.2s" values="0.018;0.032;0.018" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="0" xChannelSelector="R" yChannelSelector="G">
              <animate attributeName="scale" dur="2.6s" values="0.3;1.3;0.3" repeatCount="indefinite" />
            </feDisplacementMap>
          </filter>
        </defs>
        {/* Outer g: CSS twinkle animation only */}
        <g className="animate-twinkle" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          {/* Inner g: SVG filter only — no CSS transform here */}
          <g filter="url(#wobble-star)">
            <ellipse className="star-saturn" cx="33" cy="28" rx="26" ry="12" />
            <path className="star-sparkle" d="M32 8l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" />
            <path className="star-sparkle" d="M50 18l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" transform="translate(-7 10)" />
          </g>
        </g>
      </svg>

      <div className="relative z-10" style={{ filter: "url(#wobble-text)" }}>{children}</div>
    </main>
  );
}
