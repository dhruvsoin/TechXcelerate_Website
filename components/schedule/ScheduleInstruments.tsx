"use client";

/**
 * Aligned decorative SVG & CSS overlays calibrated pixel-for-pixel to `schedule-original.jpg` (1024×576):
 *  - F. Animated Golden Map Routes & pulsing waypoints on left and right map fragments
 *  - H. Central Golden Hourglass continuous sand trickle & subtle undulating chambers
 *  - J. Bottom Golden Compass rotating antique metallic needle
 */
export default function ScheduleInstruments() {
  return (
    <div className="schedule-instruments-layer" aria-hidden="true">
      {/* F. Glowing Traveling Pulses & Waypoints along Left & Right Map Routes */}
      <svg
        viewBox="0 0 1024 576"
        preserveAspectRatio="none"
        className="schedule-routes-svg"
      >
        <defs>
          <radialGradient id="schedWayGlow">
            <stop offset="0%" stopColor="#ffc66d" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#d4af37" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Left Map Fragment Route */}
        <path
          d="M 56 252 Q 80 248 98 239 Q 116 224 126 208"
          fill="none"
          stroke="#ffc66d"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="schedule-route-pulse"
        />
        <circle cx="98" cy="239" r="9" fill="url(#schedWayGlow)" className="schedule-waypoint-ping" />

        {/* Right Peninsula Map Routes */}
        <path
          d="M 1024 300 Q 1002 321 965 321 C 1022 330 1026 366 992 382 Q 962 405 908 392"
          fill="none"
          stroke="#ffc66d"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="schedule-route-pulse is-right"
        />
        <circle cx="965" cy="321" r="11" fill="url(#schedWayGlow)" className="schedule-waypoint-ping" />
        <circle cx="908" cy="392" r="10" fill="url(#schedWayGlow)" className="schedule-waypoint-ping is-delay" />
        <circle cx="957" cy="412" r="8" fill="url(#schedWayGlow)" className="schedule-waypoint-ping" />
      </svg>

      {/* H. Central Hourglass Seamless Flowing Golden Sand Overlay (Centered at 50.05%, 47.74%) */}
      <div className="schedule-hourglass-overlay">
        <svg viewBox="0 0 60 60" className="h-full w-full">
          <defs>
            <linearGradient id="schedSandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff1b8" />
              <stop offset="50%" stopColor="#ffc66d" />
              <stop offset="100%" stopColor="#c89b45" />
            </linearGradient>
          </defs>
          {/* Ambient Golden Hourglass Aura */}
          <circle cx="30" cy="30" r="24" fill="rgba(255, 198, 109, 0.14)" className="schedule-hg-aura" />

          {/* Upper Bulb Slight Breathing Level */}
          <path
            d="M 22 22 Q 30 20.5 38 22 L 31.2 28.8 L 28.8 28.8 Z"
            fill="url(#schedSandGrad)"
            className="schedule-hg-upper"
          />

          {/* Continuous Falling Fine Golden Sand Thread */}
          <line
            x1="30"
            y1="28.5"
            x2="30"
            y2="41.5"
            stroke="#ffe8a3"
            strokeWidth="1.25"
            strokeDasharray="2.5 2.5"
            className="schedule-hg-stream"
          />

          {/* Lower Sand Mound Subtle Shimmer */}
          <path
            d="M 22 41 Q 30 35 38 41 Z"
            fill="url(#schedSandGrad)"
            className="schedule-hg-lower"
          />
        </svg>
      </div>

      {/* J. Bottom Golden Compass Inner Rotating Needle (Centered at 50.05%, 91.67%) */}
      <div className="schedule-compass-overlay">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <defs>
            <linearGradient id="schedNeedleLight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff5cf" />
              <stop offset="50%" stopColor="#ffc66d" />
              <stop offset="100%" stopColor="#9c7227" />
            </linearGradient>
          </defs>
          <g className="schedule-compass-needle-group">
            {/* North tip (bright warm antique gold) */}
            <polygon points="50,18 53.6,50 50,50" fill="#ffe6a1" />
            <polygon points="50,18 46.4,50 50,50" fill="url(#schedNeedleLight)" />
            {/* South tail (burnished bronze) */}
            <polygon points="50,82 53.2,50 50,50" fill="#8b6220" />
            <polygon points="50,82 46.8,50 50,50" fill="#b78632" />
            {/* Center Brass Jewelled Cap */}
            <circle cx="50" cy="50" r="4.2" fill="#ffe39d" stroke="#744d15" strokeWidth="1.2" />
          </g>
        </svg>
      </div>
    </div>
  );
}
