import { useMemo, useState } from "react";
import { motion as Motion, AnimatePresence, useReducedMotion } from "framer-motion";
import DottedMap from "dotted-map";

const projectPoint = (lat, lng) => ({
  x: (lng + 180) * (800 / 360),
  y: (90 - lat) * (400 / 180),
});

const createCurvedPath = (start, end) => {
  const midX = (start.x + end.x) / 2;
  const midY = Math.min(start.y, end.y) - 46;
  return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
};

export function WorldMap({
  dots = [],
  lineColor = "#4f8a4f",
  dotColor = "#141c1638",
  backgroundColor = "transparent",
  showLabels = true,
  animationDuration = 2,
  loop = true,
}) {
  const [hoveredLocation, setHoveredLocation] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  const map = useMemo(
    () => new DottedMap({ height: 100, grid: "diagonal" }),
    []
  );

  const svgMap = useMemo(
    () =>
      map.getSVG({
        radius: 0.24,
        color: dotColor,
        shape: "circle",
        backgroundColor,
      }),
    [map, dotColor, backgroundColor]
  );

  const staggerDelay = 0.3;
  const totalAnimationTime = dots.length * staggerDelay + animationDuration;
  const pauseTime = 2;
  const fullCycleDuration = Math.max(totalAnimationTime + pauseTime, 1);

  const shouldAnimate = loop && !prefersReducedMotion;

  return (
    <div className="w-full h-full min-h-[300px] sm:min-h-[360px] relative overflow-hidden rounded-2xl select-none flex items-center justify-center">
      <img
        src={`data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`}
        className="h-full w-full pointer-events-none select-none object-cover [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)]"
        alt="Interactive dotted world map showing club connections"
        draggable={false}
      />

      <svg
        viewBox="0 0 800 400"
        className="w-full h-full absolute inset-0 pointer-events-auto select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="club-path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0" />
            <stop offset="10%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="90%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
          </linearGradient>

          <filter id="club-dot-glow">
            <feMorphology operator="dilate" radius="0.4" />
            <feGaussianBlur stdDeviation="1.2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);
          const d = createCurvedPath(startPoint, endPoint);
          const startTime = (i * staggerDelay) / fullCycleDuration;
          const endTime = (i * staggerDelay + animationDuration) / fullCycleDuration;
          const resetTime = totalAnimationTime / fullCycleDuration;

          return (
            <g key={`path-group-${i}`}>
              <Motion.path
                d={d}
                fill="none"
                stroke="url(#club-path-gradient)"
                strokeWidth="1.25"
                initial={{ pathLength: shouldAnimate ? 0 : 1 }}
                animate={
                  shouldAnimate
                    ? { pathLength: [0, 0, 1, 1, 0] }
                    : { pathLength: 1 }
                }
                transition={
                  shouldAnimate
                    ? {
                        duration: fullCycleDuration,
                        times: [0, startTime, endTime, resetTime, 1],
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatDelay: 0,
                      }
                    : { duration: 0.4 }
                }
              />

              {shouldAnimate && (
                <Motion.circle
                  r="3.2"
                  fill={lineColor}
                  initial={{ offsetDistance: "0%", opacity: 0 }}
                  animate={{
                    offsetDistance: [null, "0%", "100%", "100%", "100%"],
                    opacity: [0, 0, 1, 0, 0],
                  }}
                  transition={{
                    duration: fullCycleDuration,
                    times: [0, startTime, endTime, resetTime, 1],
                    ease: "easeInOut",
                    repeat: Infinity,
                    repeatDelay: 0,
                  }}
                  style={{ offsetPath: `path('${d}')` }}
                />
              )}
            </g>
          );
        })}

        {dots.map((dot, i) => {
          const points = [
            { point: projectPoint(dot.start.lat, dot.start.lng), label: dot.start.label, key: `start-${i}`, delay: 0 },
            { point: projectPoint(dot.end.lat, dot.end.lng), label: dot.end.label, key: `end-${i}`, delay: 0.5 },
          ];

          return (
            <g key={`points-group-${i}`}>
              {points.map(({ point, label, key, delay }) => (
                <g key={key}>
                  <Motion.g
                    onHoverStart={() => setHoveredLocation(label || "Club hub")}
                    onHoverEnd={() => setHoveredLocation(null)}
                    className="cursor-pointer"
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.25 }}
                    transition={{ type: "spring", stiffness: 400, damping: 14 }}
                  >
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="3.2"
                      fill={lineColor}
                      filter="url(#club-dot-glow)"
                    />
                    {!prefersReducedMotion && (
                      <circle cx={point.x} cy={point.y} r="3.2" fill={lineColor} opacity="0.45">
                        <animate
                          attributeName="r"
                          from="3.2"
                          to="12"
                          dur="2s"
                          begin={`${delay}s`}
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          from="0.55"
                          to="0"
                          dur="2s"
                          begin={`${delay}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                  </Motion.g>

                  {showLabels && label && (
                    <foreignObject
                      x={point.x - 54}
                      y={point.y - 30}
                      width="108"
                      height="26"
                      className="pointer-events-none"
                    >
                      <div className="flex items-center justify-center h-full">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/95 text-base-content border border-base-300 shadow-xs whitespace-nowrap">
                          {label}
                        </span>
                      </div>
                    </foreignObject>
                  )}
                </g>
              ))}
            </g>
          );
        })}
      </svg>

      {/* Hover Tooltip */}
      <AnimatePresence>
        {hoveredLocation && (
          <Motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute top-4 right-4 bg-white/95 text-base-content px-3 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-sm border border-base-300 shadow-xs"
          >
            {hoveredLocation}
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WorldMap;
