import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AnimatedCaption,
  BackgroundAudio,
  FilmGrainOverlay,
  KenBurnsFrame,
  LightLeakTransition,
  computeSlotSegments,
} from '../components/video';
import { FONT_THEMES } from './styles';
import type {
  LightLeakHue,
  MediaSlot,
  TemplateRenderProps,
  VideoTemplate,
} from './types';

const DEFAULT_SLOTS: MediaSlot[] = [
  {
    id: 'wpr-1',
    label: 'SANTORINI · JTR',
    acceptedType: 'both',
    durationInFrames: 72,
    caption: 'Whitewashed cliffs glowing above the Aegean Sea',
    transition: 'flash',
    placeholderScene: 'santorini-white',
  },
  {
    id: 'wpr-2',
    label: 'KYOTO · KIX',
    acceptedType: 'both',
    durationInFrames: 72,
    caption: 'Lantern-lit rooftops emerging through indigo dusk',
    transition: 'flash',
    placeholderScene: 'kyoto-dusk',
  },
  {
    id: 'wpr-3',
    label: 'ALPS · ZRH',
    acceptedType: 'both',
    durationInFrames: 72,
    caption: 'Glacier peaks cutting sharply above the cloud deck',
    transition: 'flash',
    placeholderScene: 'snowy-peaks',
  },
  {
    id: 'wpr-4',
    label: 'MAUI · OGG',
    acceptedType: 'both',
    durationInFrames: 72,
    caption: 'Turquoise coves and golden palms below the wing',
    transition: 'flash',
    placeholderScene: 'tropical-palms',
  },
  {
    id: 'wpr-5',
    label: 'PARIS · CDG',
    acceptedType: 'both',
    durationInFrames: 72,
    caption: 'Twilight boulevards sparkling on final descent',
    transition: 'flash',
    placeholderScene: 'paris-boulevard',
  },
];

const TELEPORT_HUES: LightLeakHue[] = [
  'warm-gold',
  'cyan',
  'rose',
  'amber',
  'violet',
];

const MONO_FONT = '"JetBrains Mono", "Courier New", monospace';

export const WindowPortalReveal: React.FC<TemplateRenderProps> = ({
  aspectRatio,
  slots,
  hookTitle,
  location,
  closingLine,
  colorPreset,
  fontTheme,
  mediaFit,
  audioTrack,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isVertical = aspectRatio === '9:16';
  const font = FONT_THEMES[fontTheme];
  const activeSlots = slots.length > 0 ? slots : DEFAULT_SLOTS;

  // Rapid beat-synced cuts (~72 frames each across 360 frames for 5 slots)
  const segments = computeSlotSegments(activeSlots, durationInFrames, {
    startOffset: 0,
    overlapFrames: 0,
  });

  // Determine current active destination clip & local frame inside that beat
  let activeSegIdx = 0;
  let localBeatFrame = frame;
  for (let i = 0; i < segments.length; i += 1) {
    if (frame >= segments[i].start) {
      activeSegIdx = i;
      localBeatFrame = frame - segments[i].start;
    }
  }
  const activeSeg = segments[activeSegIdx] ?? segments[0];
  const activeSlot = activeSeg.slot;
  const isLastClip = activeSegIdx === segments.length - 1;

  // Pill-shaped airplane/train cabin window aperture geometry
  const winW = isVertical ? Math.round(width * 0.68) : Math.round(width * 0.44);
  const winH = isVertical
    ? Math.round(height * 0.56)
    : Math.round(height * 0.68);
  const winX = Math.round((width - winW) / 2);
  const winY = isVertical
    ? Math.round((height - winH) / 2 - 24)
    : Math.round((height - winH) / 2 + 8);
  const winRadius = Math.round(Math.min(winW, winH) * 0.46);

  // Subtle pull-shade micro-lift on every destination teleport cut
  const shadeBump = spring({
    frame: localBeatFrame,
    fps,
    config: { damping: 16, stiffness: 210, mass: 0.7 },
  });
  const shadeVisibleHeight =
    (isVertical ? 82 : 66) + interpolate(shadeBump, [0, 1], [16, 0]);

  // Subtle diagonal glass reflection drift across the cabin window pane
  const sheenShiftX = interpolate(frame, [0, durationInFrames], [-90, 110], {
    extrapolateRight: 'clamp',
  });

  // Waypoint pill punch animation on each destination cut
  const waypointPop = spring({
    frame: activeSegIdx === 0 ? frame + 6 : localBeatFrame,
    fps,
    config: { damping: 16, stiffness: 220, mass: 0.65 },
  });

  // Closing line beat on the tail of the final destination
  const closingStart = Math.max(0, durationInFrames - 56);
  const showClosing = isLastClip && frame >= closingStart && Boolean(closingLine.trim());

  const maskId = `cabin-window-cutout-${aspectRatio.replace(':', '-')}`;

  return (
    <AbsoluteFill style={{ backgroundColor: '#14171f', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* LAYER 1 (BEHIND WINDOW): 5 Rapid Beat-Synced Destination Clips with Punch-Zoom & Teleport Flashes */}
      <AbsoluteFill>
        {segments.map((seg, idx) => {
          const hue = TELEPORT_HUES[idx % TELEPORT_HUES.length];
          return (
            <Sequence
              key={seg.slot.id}
              from={seg.start}
              durationInFrames={seg.duration}
            >
              <DestinationWindowClip
                slot={seg.slot}
                durationInFrames={seg.duration}
                isFirst={idx === 0}
                colorPreset={colorPreset}
                mediaFit={mediaFit}
                leakHue={hue}
              />
            </Sequence>
          );
        })}
      </AbsoluteFill>

      {/* LAYER 2 (INSIDE APERTURE): Pull-Shade Top Edge + Diagonal Glass Reflection + Inner Bevel Shadow */}
      <div
        style={{
          position: 'absolute',
          left: winX,
          top: winY,
          width: winW,
          height: winH,
          borderRadius: winRadius,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        {/* Subtle diagonal cabin glass reflection sheen */}
        <div
          style={{
            position: 'absolute',
            inset: '-25%',
            transform: `translateX(${sheenShiftX}px) rotate(-20deg)`,
            background:
              'linear-gradient(90deg, transparent 32%, rgba(255, 255, 255, 0.16) 46%, rgba(255, 255, 255, 0.05) 54%, transparent 68%)',
          }}
        />

        {/* Subtle dual-pane airplane window breather hole detail near bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? 36 : 26,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 9,
            height: 9,
            borderRadius: 9999,
            border: '1.5px solid rgba(255, 255, 255, 0.32)',
            backgroundColor: 'rgba(15, 23, 42, 0.25)',
          }}
        />

        {/* Sliding Pull-Shade & Sculpted Grip Handle tucked cleanly at the top edge */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: shadeVisibleHeight,
            background:
              'linear-gradient(180deg, #d7d2c8 0%, #ebe7df 72%, #c9c3b8 100%)',
            boxShadow:
              '0 10px 26px rgba(0, 0, 0, 0.42), inset 0 -2px 4px rgba(0, 0, 0, 0.18)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 10,
          }}
        >
          {/* Subtle pleated shade ridges */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'repeating-linear-gradient(180deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 2px, transparent 2px, transparent 12px)',
            }}
          />
          {/* Sculpted recessed pull-shade handle */}
          <div
            style={{
              position: 'relative',
              width: isVertical ? 148 : 132,
              height: 16,
              borderRadius: 9999,
              background:
                'linear-gradient(180deg, #b5afa4 0%, #e5e0d7 55%, #9f988d 100%)',
              boxShadow:
                'inset 0 2px 4px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(255, 255, 255, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 64,
                height: 4,
                borderRadius: 9999,
                backgroundColor: 'rgba(42, 38, 34, 0.42)',
              }}
            />
          </div>
        </div>

        {/* Deep recessed inner bevel shadow inside window frame */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: winRadius,
            boxShadow:
              'inset 0 20px 44px rgba(8, 10, 16, 0.62), inset 0 -16px 36px rgba(8, 10, 16, 0.45), inset 0 0 0 6px rgba(22, 24, 30, 0.55)',
          }}
        />
      </div>

      {/* LAYER 3 (FOREGROUND MASK): Sculpted Matte Airplane/Train Cabin Interior Surround */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width={width} height={height} fill="white" />
            <rect
              x={winX}
              y={winY}
              width={winW}
              height={winH}
              rx={winRadius}
              ry={winRadius}
              fill="black"
            />
          </mask>
          {/* Warm matte molded cabin interior wall lighting gradient */}
          <linearGradient id="cabin-wall-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e8e2d7" />
            <stop offset="48%" stopColor="#d7cfc2" />
            <stop offset="100%" stopColor="#b5aba0" />
          </linearGradient>
          <radialGradient id="cabin-ambient-vignette" cx="50%" cy="46%" r="68%">
            <stop offset="0%" stopColor="rgba(255, 252, 245, 0.12)" />
            <stop offset="62%" stopColor="rgba(28, 30, 38, 0.24)" />
            <stop offset="100%" stopColor="rgba(12, 14, 20, 0.72)" />
          </radialGradient>
        </defs>

        {/* Sculpted matte cabin surround panel with pill cutout */}
        <g mask={`url(#${maskId})`}>
          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            fill="url(#cabin-wall-grad)"
          />
          {/* Subtle cabin fuselage vertical panel seams */}
          <line
            x1={isVertical ? 54 : Math.round(width * 0.14)}
            y1="0"
            x2={isVertical ? 54 : Math.round(width * 0.14)}
            y2={height}
            stroke="rgba(35, 32, 28, 0.12)"
            strokeWidth="2"
          />
          <line
            x1={isVertical ? width - 54 : Math.round(width * 0.86)}
            y1="0"
            x2={isVertical ? width - 54 : Math.round(width * 0.86)}
            y2={height}
            stroke="rgba(35, 32, 28, 0.12)"
            strokeWidth="2"
          />
          {/* Subtle molded cabin ambient lighting falloff */}
          <rect
            x="0"
            y="0"
            width={width}
            height={height}
            fill="url(#cabin-ambient-vignette)"
          />
        </g>

        {/* Outer sculpted raised bezel rim around the pill window */}
        <rect
          x={winX - 18}
          y={winY - 18}
          width={winW + 36}
          height={winH + 36}
          rx={winRadius + 18}
          ry={winRadius + 18}
          fill="none"
          stroke="rgba(255, 251, 245, 0.58)"
          strokeWidth="3"
        />
        <rect
          x={winX - 10}
          y={winY - 10}
          width={winW + 20}
          height={winH + 20}
          rx={winRadius + 10}
          ry={winRadius + 10}
          fill="none"
          stroke="rgba(42, 39, 36, 0.34)"
          strokeWidth="12"
        />
        <rect
          x={winX}
          y={winY}
          width={winW}
          height={winH}
          rx={winRadius}
          ry={winRadius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.38)"
          strokeWidth="2"
        />
      </svg>

      {/* TOP CABIN HEADER: Flight Waypoint Tag & Teleport Progress Dots */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 76 : 28,
          left: isVertical ? 48 : 68,
          right: isVertical ? 48 : 68,
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: isVertical ? 'center' : 'space-between',
          gap: isVertical ? 18 : 16,
          pointerEvents: 'none',
        }}
      >
        {/* Cabin seat / route eyebrow */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 16px',
            borderRadius: 9999,
            backgroundColor: 'rgba(20, 22, 28, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)',
          }}
        >
          <span
            style={{
              fontFamily: MONO_FONT,
              fontSize: isVertical ? 16 : 15,
              fontWeight: 700,
              letterSpacing: '0.2em',
              color: '#FDE68A',
            }}
          >
            ✈ {location || 'SEAT 14A'}
          </span>
        </div>

        {/* Live Flight Waypoint Tag updating crisply on every beat cut */}
        <div
          style={{
            transform: `scale(${interpolate(waypointPop, [0, 1], [0.92, 1])})`,
            opacity: interpolate(waypointPop, [0, 1], [0.65, 1]),
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: isVertical ? '10px 24px' : '8px 20px',
            borderRadius: 9999,
            backgroundColor: 'rgba(15, 18, 26, 0.84)',
            border: '1px solid rgba(253, 230, 138, 0.42)',
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.28)',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 9999,
              backgroundColor: '#38BDF8',
              boxShadow: '0 0 10px rgba(56, 189, 248, 0.9)',
            }}
          />
          <span
            style={{
              fontFamily: MONO_FONT,
              fontSize: isVertical ? 19 : 16,
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#FFFFFF',
            }}
          >
            {activeSlot.label}
          </span>
          <span
            style={{
              fontFamily: MONO_FONT,
              fontSize: isVertical ? 16 : 14,
              fontWeight: 600,
              letterSpacing: '0.16em',
              color: '#FDE68A',
            }}
          >
            {String(activeSegIdx + 1).padStart(2, '0')}/
            {String(segments.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* BOTTOM CABIN CAPTION AREA: Crisp Destination Caption / Hook Title / Closing Line */}
      <div
        style={{
          position: 'absolute',
          left: isVertical ? 56 : Math.round(width * 0.16),
          right: isVertical ? 56 : Math.round(width * 0.16),
          bottom: isVertical ? 82 : 24,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isVertical ? 18 : 10,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            padding: isVertical ? '18px 28px' : '10px 24px',
            borderRadius: 18,
            backgroundColor: 'rgba(16, 18, 25, 0.78)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.28)',
            maxWidth: '100%',
          }}
        >
          {showClosing ? (
            <AnimatedCaption
              eyebrow={hookTitle || 'NEXT STOP'}
              text={closingLine}
              fontTheme={fontTheme}
              variant="editorial"
              align="center"
              size={isVertical ? 40 : 32}
              color="#FFFFFF"
              accentColor="#FDE68A"
              delay={closingStart}
            />
          ) : (
            <AnimatedCaption
              key={`caption-${activeSlot.id}`}
              eyebrow={
                activeSegIdx === 0 && hookTitle.trim()
                  ? hookTitle
                  : `WAYPOINT 0${activeSegIdx + 1} · ${activeSlot.label}`
              }
              text={activeSlot.caption}
              fontTheme={fontTheme}
              variant="slide-up"
              align="center"
              size={isVertical ? 34 : 26}
              color="#FFFFFF"
              accentColor="#FDE68A"
              delay={activeSeg.start}
            />
          )}
        </div>

        {/* Teleport progress waypoints strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {segments.map((seg, idx) => {
            const isActive = idx === activeSegIdx;
            const isVisited = idx < activeSegIdx;
            return (
              <div
                key={`wp-dot-${seg.slot.id}`}
                style={{
                  width: isActive ? 34 : 10,
                  height: 6,
                  borderRadius: 9999,
                  backgroundColor: isActive
                    ? '#FDE68A'
                    : isVisited
                      ? 'rgba(20, 24, 34, 0.72)'
                      : 'rgba(20, 24, 34, 0.28)',
                  boxShadow: isActive
                    ? '0 0 12px rgba(253, 230, 138, 0.85)'
                    : 'none',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Subtle brand font reference kept clean on 16:9 side placard */}
      {!isVertical && (
        <div
          style={{
            position: 'absolute',
            left: 52,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            maxWidth: Math.round(width * 0.2),
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: font.accentFamily,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: '0.26em',
              textTransform: 'uppercase',
              color: 'rgba(28, 30, 38, 0.65)',
            }}
          >
            TELEPORT LOG
          </span>
          <span
            style={{
              fontFamily: font.displayFamily,
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1.08,
              color: '#181a22',
            }}
          >
            {hookTitle}
          </span>
        </div>
      )}

      <FilmGrainOverlay opacity={0.065} vignette={0.28} />
    </AbsoluteFill>
  );
};

interface DestinationWindowClipProps {
  slot: MediaSlot;
  durationInFrames: number;
  isFirst: boolean;
  colorPreset: TemplateRenderProps['colorPreset'];
  mediaFit: TemplateRenderProps['mediaFit'];
  leakHue: LightLeakHue;
}

const DestinationWindowClip: React.FC<DestinationWindowClipProps> = ({
  slot,
  durationInFrames,
  isFirst,
  colorPreset,
  mediaFit,
  leakHue,
}) => {
  return (
    <AbsoluteFill>
      <KenBurnsFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        motion="punch-zoom"
        durationInFrames={durationInFrames}
        intensity={1.04}
      />

      {/* Beat-synced teleport light-leak flash on every destination swap */}
      <LightLeakTransition
        durationInFrames={durationInFrames}
        entryFrames={isFirst ? 0 : 14}
        exitFrames={8}
        hue={leakHue}
        whiteFlash={!isFirst}
      />
    </AbsoluteFill>
  );
};

export const windowPortalTemplate: VideoTemplate = {
  id: 'window-portal-reveal',
  compositionId: 'WindowPortalReveal',
  name: 'Window Portal / Teleport Reveal',
  category: 'travel',
  description:
    'Sculpted matte airplane/train window cutout foreground with recessed bevels, top pull-shade handle, and glass sheen as 5 travel destinations teleport rapidly behind the window on beat-synced cuts.',
  tags: ['Window Portal', 'Teleport Cuts', 'Beat-Sync'],
  accentGradient:
    'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 52%, #f59e0b 100%)',
  durationInFrames: 360,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: 'Window Seat Teleport',
  defaultLocation: 'SEAT 14A · WINDOW',
  defaultClosingLine: 'Where should we land next?',
  slots: DEFAULT_SLOTS,
  component: WindowPortalReveal,
};
