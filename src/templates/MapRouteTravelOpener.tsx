import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TemplateRenderProps } from './types';
import { FONT_THEMES } from './styles';
import { MediaFrame } from './shared/MediaFrame';
import {
  BackgroundAudio,
  FilmGrainOverlay,
  VignetteOverlay,
} from './shared/Effects';

const INTRO_FRAMES = 135; // 4.5s animated map route intro
const CROSSFADE = 14;

export const MapRouteTravelOpener: React.FC<TemplateRenderProps> = ({
  aspectRatio,
  slots,
  hookTitle,
  location,
  routeDestination,
  closingLine,
  colorPreset,
  fontTheme,
  mediaFit,
  audioTrack,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const font = FONT_THEMES[fontTheme];
  const isVertical = aspectRatio === '9:16';

  const originLabel = location.trim() || 'SAN FRANCISCO';
  const destinationLabel = routeDestination?.trim() || 'KYOTO, JAPAN';

  const clipsStart = INTRO_FRAMES - CROSSFADE;
  const remainingFrames = Math.max(120, durationInFrames - clipsStart);
  const perClip = Math.floor(
    (remainingFrames + CROSSFADE * Math.max(0, slots.length - 1)) /
      Math.max(1, slots.length),
  );

  const closingOpacity = interpolate(
    frame,
    [durationInFrames - 72, durationInFrames - 46],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b1018' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Travel Clips Sequence (starts as Map zooms in) */}
      {slots.map((slot, index) => {
        const start = clipsStart + index * (perClip - CROSSFADE);
        const duration =
          index === slots.length - 1 ? durationInFrames - start : perClip;
        return (
          <Sequence key={slot.id} from={start} durationInFrames={duration}>
            <TravelClipSlide
              slot={slot}
              index={index}
              total={slots.length}
              duration={duration}
              isVertical={isVertical}
              destination={destinationLabel}
              colorPreset={colorPreset}
              mediaFit={mediaFit}
              fontDisplay={font.displayFamily}
              fontAccent={font.accentFamily}
            />
          </Sequence>
        );
      })}

      {/* Animated Map Route Intro (first 4.5s) */}
      <Sequence from={0} durationInFrames={INTRO_FRAMES}>
        <MapRouteIntro
          origin={originLabel}
          destination={destinationLabel}
          hookTitle={hookTitle}
          isVertical={isVertical}
          fontDisplay={font.displayFamily}
          fontAccent={font.accentFamily}
        />
      </Sequence>

      <VignetteOverlay strength={0.44} />
      <FilmGrainOverlay opacity={0.07} />

      {/* Closing Banner */}
      {closingLine.trim() && closingOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? 196 : 126,
            left: 0,
            right: 0,
            textAlign: 'center',
            padding: '0 72px',
            opacity: closingOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 48 : 42,
              fontWeight: 600,
              color: '#FFFDF7',
              textShadow: '0 8px 32px rgba(0, 0, 0, 0.7)',
            }}
          >
            {closingLine}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

interface MapRouteIntroProps {
  origin: string;
  destination: string;
  hookTitle: string;
  isVertical: boolean;
  fontDisplay: string;
  fontAccent: string;
}

const MapRouteIntro: React.FC<MapRouteIntroProps> = ({
  origin,
  destination,
  hookTitle,
  isVertical,
  fontDisplay,
  fontAccent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Route progress from 0 to 1 between frames 16 and 96
  const routeProgress = interpolate(frame, [16, 94], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Camera zoom smoothly into destination pin at end of intro
  const zoomStart = 98;
  const zoomScale = interpolate(frame, [zoomStart, INTRO_FRAMES], [1, 3.4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const introOpacity = interpolate(
    frame,
    [INTRO_FRAMES - CROSSFADE - 4, INTRO_FRAMES],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Coordinates in 1000x1000 SVG space
  const p0 = isVertical ? { x: 220, y: 690 } : { x: 185, y: 620 };
  const pc = isVertical ? { x: 460, y: 410 } : { x: 510, y: 240 };
  const p1 = isVertical ? { x: 775, y: 315 } : { x: 815, y: 350 };

  // Quadratic Bezier point for moving plane/marker dot
  const t = routeProgress;
  const inv = 1 - t;
  const curX = inv * inv * p0.x + 2 * inv * t * pc.x + t * t * p1.x;
  const curY = inv * inv * p0.y + 2 * inv * t * pc.y + t * t * p1.y;

  // Tangent angle for plane rotation
  const dx = 2 * inv * (pc.x - p0.x) + 2 * t * (p1.x - pc.x);
  const dy = 2 * inv * (pc.y - p0.y) + 2 * t * (p1.y - pc.y);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  const pathLength = 920;
  const dashOffset = interpolate(routeProgress, [0, 1], [pathLength, 0]);

  const destArriveSpring = spring({
    frame: Math.max(0, frame - 88),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const pulseRing = (frame % 36) / 36;

  return (
    <AbsoluteFill
      style={{
        opacity: introOpacity,
        background:
          'radial-gradient(ellipse at 55% 42%, #172336 0%, #0d1421 55%, #070b12 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Zooming Cartographic Canvas centered toward destination */}
      <AbsoluteFill
        style={{
          transformOrigin: `${(p1.x / 1000) * 100}% ${(p1.y / 1000) * 100}%`,
          transform: `scale(${zoomScale})`,
        }}
      >
        {/* Topographic Contour Lines & Coordinate Grid */}
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: '100%', height: '100%' }}
        >
          {/* Lat/Lng grid */}
          {[150, 300, 450, 600, 750, 900].map((pos) => (
            <React.Fragment key={pos}>
              <line
                x1={pos}
                y1={0}
                x2={pos}
                y2={1000}
                stroke="rgba(148, 163, 184, 0.08)"
                strokeWidth="1"
              />
              <line
                x1={0}
                y1={pos}
                x2={1000}
                y2={pos}
                stroke="rgba(148, 163, 184, 0.08)"
                strokeWidth="1"
              />
            </React.Fragment>
          ))}

          {/* Decorative stylized contour rings */}
          <ellipse
            cx="240"
            cy="700"
            rx="210"
            ry="130"
            fill="rgba(56, 189, 248, 0.04)"
            stroke="rgba(148, 163, 184, 0.12)"
            strokeWidth="1.2"
          />
          <ellipse
            cx="240"
            cy="700"
            rx="130"
            ry="78"
            fill="none"
            stroke="rgba(148, 163, 184, 0.1)"
            strokeWidth="1"
          />
          <ellipse
            cx="770"
            cy="320"
            rx="240"
            ry="150"
            fill="rgba(251, 146, 60, 0.05)"
            stroke="rgba(251, 191, 36, 0.16)"
            strokeWidth="1.2"
          />
          <ellipse
            cx="770"
            cy="320"
            rx="145"
            ry="88"
            fill="none"
            stroke="rgba(251, 191, 36, 0.13)"
            strokeWidth="1"
          />

          {/* Faint full preview route guide */}
          <path
            d={`M ${p0.x} ${p0.y} Q ${pc.x} ${pc.y} ${p1.x} ${p1.y}`}
            fill="none"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth="3"
            strokeDasharray="8 12"
          />

          {/* Animated dotted route trail */}
          <path
            d={`M ${p0.x} ${p0.y} Q ${pc.x} ${pc.y} ${p1.x} ${p1.y}`}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="10 14"
            pathLength={pathLength}
            strokeDashoffset={dashOffset}
          />

          {/* Origin Pin */}
          <circle
            cx={p0.x}
            cy={p0.y}
            r={12 + pulseRing * 18}
            fill="none"
            stroke="rgba(125, 211, 252, 0.45)"
            strokeWidth="2"
            opacity={1 - pulseRing}
          />
          <circle cx={p0.x} cy={p0.y} r="9" fill="#38bdf8" />
          <circle cx={p0.x} cy={p0.y} r="4" fill="#ffffff" />

          {/* Destination Pin */}
          <circle
            cx={p1.x}
            cy={p1.y}
            r={14 + pulseRing * 28}
            fill="none"
            stroke="rgba(251, 191, 36, 0.6)"
            strokeWidth="2.2"
            opacity={destArriveSpring * (1 - pulseRing)}
          />
          <circle
            cx={p1.x}
            cy={p1.y}
            r={10 + destArriveSpring * 3}
            fill="#fbbf24"
          />
          <circle cx={p1.x} cy={p1.y} r="4.5" fill="#ffffff" />

          {/* Animated Paper Plane / Marker along curve */}
          {routeProgress > 0.01 && routeProgress < 0.99 && (
            <g
              transform={`translate(${curX}, ${curY}) rotate(${angleDeg})`}
            >
              <polygon
                points="18,0 -12,-10 -6,0 -12,10"
                fill="#FFFFFF"
                stroke="#fbbf24"
                strokeWidth="1.5"
              />
            </g>
          )}
        </svg>

        {/* Origin Label */}
        <div
          style={{
            position: 'absolute',
            left: `${(p0.x / 1000) * 100}%`,
            top: `${(p0.y / 1000) * 100 + 3.5}%`,
            transform: 'translateX(-50%)',
            padding: '8px 18px',
            borderRadius: 6,
            backgroundColor: 'rgba(10, 16, 28, 0.84)',
            border: '1px solid rgba(56, 189, 248, 0.42)',
            fontFamily: fontAccent,
            fontSize: isVertical ? 22 : 20,
            fontWeight: 700,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#e0f2fe',
            whiteSpace: 'nowrap',
          }}
        >
          {origin}
        </div>

        {/* Destination Label */}
        <div
          style={{
            position: 'absolute',
            left: `${(p1.x / 1000) * 100}%`,
            top: `${(p1.y / 1000) * 100 - 8.5}%`,
            transform: `translateX(-50%) scale(${0.92 + destArriveSpring * 0.1})`,
            padding: '10px 22px',
            borderRadius: 6,
            backgroundColor: 'rgba(251, 191, 36, 0.18)',
            border: '1.5px solid rgba(251, 191, 36, 0.85)',
            backdropFilter: 'blur(8px)',
            fontFamily: fontAccent,
            fontSize: isVertical ? 24 : 22,
            fontWeight: 700,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#fef3c7',
            whiteSpace: 'nowrap',
            boxShadow: '0 10px 30px rgba(251, 191, 36, 0.2)',
          }}
        >
          {destination}
        </div>
      </AbsoluteFill>

      {/* Top Editorial Expedition Header */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 112 : 62,
          left: 64,
          right: 64,
          textAlign: 'center',
          opacity: interpolate(frame, [0, 18, 92, 112], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 18,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#fbbf24',
            marginBottom: 12,
          }}
        >
          FLIGHT LOG · {Math.round(routeProgress * 100)}% EN ROUTE
        </div>
        <div
          style={{
            fontFamily: fontDisplay,
            fontSize: isVertical ? 68 : 62,
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '-0.01em',
          }}
        >
          {hookTitle || `${origin} → ${destination}`}
        </div>
      </div>
    </AbsoluteFill>
  );
};

interface TravelClipSlideProps {
  slot: TemplateRenderProps['slots'][number];
  index: number;
  total: number;
  duration: number;
  isVertical: boolean;
  destination: string;
  colorPreset: TemplateRenderProps['colorPreset'];
  mediaFit: TemplateRenderProps['mediaFit'];
  fontDisplay: string;
  fontAccent: string;
}

const TravelClipSlide: React.FC<TravelClipSlideProps> = ({
  slot,
  index,
  total,
  duration,
  isVertical,
  destination,
  colorPreset,
  mediaFit,
  fontDisplay,
  fontAccent,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, CROSSFADE], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const fadeOut =
    index === total - 1
      ? 1
      : interpolate(frame, [duration - CROSSFADE, duration], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const scale = interpolate(frame, [0, duration], [1.08, 1.01]);

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      <MediaFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        scale={scale}
      />

      {/* Persistent subtle destination waypoint pill */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 76 : 54,
          left: isVertical ? 56 : 64,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 18px',
          borderRadius: 9999,
          backgroundColor: 'rgba(11, 16, 24, 0.62)',
          border: '1px solid rgba(251, 191, 36, 0.4)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '9999px',
            backgroundColor: '#fbbf24',
          }}
        />
        <span
          style={{
            fontFamily: fontAccent,
            fontSize: 18,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#fef3c7',
            fontWeight: 600,
          }}
        >
          {destination}
        </span>
      </div>

      {/* Bottom caption bar */}
      {slot.caption.trim() && (
        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? 112 : 66,
            left: isVertical ? 56 : 64,
            right: isVertical ? 56 : 64,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
          }}
        >
          <div
            style={{
              fontFamily: fontDisplay,
              fontSize: isVertical ? 42 : 38,
              fontWeight: 600,
              color: '#FFFFFF',
              textShadow: '0 6px 24px rgba(0, 0, 0, 0.72)',
            }}
          >
            {slot.caption}
          </div>
          <div
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 18,
              color: 'rgba(255, 255, 255, 0.72)',
              letterSpacing: '0.14em',
            }}
          >
            STOP 0{index + 1}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
