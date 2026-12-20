import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {
  KenBurnsMotion,
  MediaSlot,
  TemplateRenderProps,
  VideoTemplate,
} from './types';
import { FONT_THEMES } from './styles';
import {
  AnimatedCaption,
  BackgroundAudio,
  BlurredBackdrop,
  FilmGrainOverlay,
  KenBurnsFrame,
  computeSlotSegments,
} from '../components/video';

const TILE_MOTIONS: KenBurnsMotion[] = [
  'zoom-in',
  'drift',
  'pan-right',
  'zoom-out',
  'pan-left',
  'drift',
];

// Asymmetric Bento weights for 9:16 (2 cols × 3 rows) and 16:9 (3 cols × 2 rows)
const VERTICAL_ROWS: { rowFlex: number; cols: { slotIndex: number; colFlex: number }[] }[] = [
  {
    rowFlex: 1.14,
    cols: [
      { slotIndex: 0, colFlex: 1.18 },
      { slotIndex: 1, colFlex: 0.82 },
    ],
  },
  {
    rowFlex: 0.94,
    cols: [
      { slotIndex: 2, colFlex: 0.84 },
      { slotIndex: 3, colFlex: 1.16 },
    ],
  },
  {
    rowFlex: 1.04,
    cols: [
      { slotIndex: 4, colFlex: 1.12 },
      { slotIndex: 5, colFlex: 0.88 },
    ],
  },
];

const HORIZONTAL_ROWS: { rowFlex: number; cols: { slotIndex: number; colFlex: number }[] }[] = [
  {
    rowFlex: 1.08,
    cols: [
      { slotIndex: 0, colFlex: 1.22 },
      { slotIndex: 1, colFlex: 0.86 },
      { slotIndex: 2, colFlex: 1.0 },
    ],
  },
  {
    rowFlex: 0.94,
    cols: [
      { slotIndex: 3, colFlex: 0.9 },
      { slotIndex: 4, colFlex: 1.2 },
      { slotIndex: 5, colFlex: 0.98 },
    ],
  },
];

export const ContactSheetCollage: React.FC<TemplateRenderProps> = ({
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
  const { fps, durationInFrames } = useVideoConfig();
  const font = FONT_THEMES[fontTheme];
  const isVertical = aspectRatio === '9:16';

  const visibleSlots = slots.slice(0, 6);
  const segments = computeSlotSegments(visibleSlots, durationInFrames);

  const activeSegment =
    segments.find(
      (seg) => frame >= seg.start && frame < seg.start + seg.duration,
    ) ?? segments[segments.length - 1];

  const activeIndex = activeSegment ? activeSegment.index : 0;
  const localFrame = activeSegment ? frame - activeSegment.start : 0;
  const segDuration = activeSegment ? activeSegment.duration : 75;
  const activeSlot: MediaSlot | undefined =
    visibleSlots[activeIndex] ?? visibleSlots[0];

  // Smooth spring spotlight entrance on each tile highlight
  const spotlightEnter = spring({
    frame: activeIndex === 0 ? localFrame + 6 : localFrame,
    fps,
    config: { damping: 16, stiffness: 155, mass: 0.8 },
  });

  // Gentle settle before handing spotlight to the next tile
  const spotlightExit =
    activeIndex === visibleSlots.length - 1
      ? 0
      : interpolate(
          localFrame,
          [Math.max(10, segDuration - 10), segDuration],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
        );

  const spotlightStrength = Math.max(
    0,
    Math.min(1, spotlightEnter * (1 - spotlightExit * 0.65)),
  );

  const closingOpacity = interpolate(
    frame,
    [durationInFrames - 50, durationInFrames - 24],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const rowsLayout = isVertical ? VERTICAL_ROWS : HORIZONTAL_ROWS;
  const sprocketCount = isVertical ? 18 : 11;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0b0e', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Warm darkroom ambient glow derived from the highlighted tile */}
      <BlurredBackdrop
        slot={activeSlot}
        colorPreset={colorPreset}
        blurPx={54}
        brightness={0.26}
        saturate={1.05}
        tintColor="rgba(9, 9, 12, 0.7)"
      />

      {/* Subtle 35mm film sprocket edges */}
      {(['left', 'right'] as const).map((side) => (
        <div
          key={side}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            [side]: 12,
            width: 22,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-around',
            alignItems: 'center',
            opacity: 0.36,
            zIndex: 5,
            pointerEvents: 'none',
          }}
        >
          {Array.from({ length: sprocketCount }).map((_, idx) => (
            <div
              key={`${side}-sp-${idx}`}
              style={{
                width: 14,
                height: 24,
                borderRadius: 4,
                backgroundColor: '#050507',
                border: '1px solid rgba(255, 224, 178, 0.18)',
              }}
            />
          ))}
        </div>
      ))}

      {/* Top Darkroom Header */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 54 : 28,
          left: isVertical ? 52 : 68,
          right: isVertical ? 52 : 68,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(251, 191, 36, 0.22)',
          paddingBottom: isVertical ? 16 : 10,
          zIndex: 30,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: isVertical ? 17 : 14,
              letterSpacing: '0.24em',
              color: '#F59E0B',
              textTransform: 'uppercase',
            }}
          >
            {location.trim() || '35MM CONTACT SHEET · KODAK 400TX'}
          </div>
          {hookTitle.trim() && (
            <div
              style={{
                fontFamily: font.displayFamily,
                fontSize: isVertical ? 44 : 34,
                fontWeight: 700,
                color: '#FAF6EE',
                lineHeight: 1.06,
              }}
            >
              {hookTitle}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 3,
            fontFamily: '"JetBrains Mono", monospace',
          }}
        >
          <span
            style={{
              fontSize: isVertical ? 14 : 12,
              letterSpacing: '0.2em',
              color: 'rgba(250, 246, 238, 0.52)',
            }}
          >
            SPOTLIGHT
          </span>
          <span
            style={{
              fontSize: isVertical ? 26 : 22,
              fontWeight: 800,
              color: '#FBBF24',
              letterSpacing: '0.12em',
            }}
          >
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(visibleSlots.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Asymmetric Bento 2×3 (9:16) / 3×2 (16:9) Grid Playing All 6 Clips Simultaneously */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 182 : 114,
          bottom: isVertical ? 286 : 168,
          left: isVertical ? 52 : 68,
          right: isVertical ? 52 : 68,
          display: 'flex',
          flexDirection: 'column',
          gap: isVertical ? 20 : 18,
          zIndex: 15,
        }}
      >
        {rowsLayout.map((row, rowIdx) => (
          <div
            key={`bento-row-${rowIdx}`}
            style={{
              flex: row.rowFlex,
              display: 'flex',
              gap: isVertical ? 20 : 18,
              minHeight: 0,
            }}
          >
            {row.cols.map(({ slotIndex, colFlex }) => {
              const slot = visibleSlots[slotIndex];
              if (!slot) {
                return null;
              }

              const isActive = slotIndex === activeIndex;
              const badgeNum = String(slotIndex + 1).padStart(2, '0');
              const tileScale = isActive
                ? interpolate(spotlightStrength, [0, 1], [1, 1.048])
                : interpolate(spotlightStrength, [0, 1], [0.99, 0.968]);
              const tileBrightness = isActive
                ? interpolate(spotlightStrength, [0, 1], [1.0, 1.08])
                : interpolate(spotlightStrength, [0, 1], [0.82, 0.56]);
              const tileOpacity = isActive
                ? 1
                : interpolate(spotlightStrength, [0, 1], [0.84, 0.62]);

              return (
                <div
                  key={slot.id}
                  style={{
                    flex: colFlex,
                    position: 'relative',
                    borderRadius: 18,
                    padding: isVertical ? 10 : 8,
                    backgroundColor: '#121216',
                    border: isActive
                      ? '2.5px solid rgba(251, 191, 36, 0.92)'
                      : '1.5px solid rgba(255, 250, 240, 0.14)',
                    boxShadow: isActive
                      ? '0 24px 64px rgba(0, 0, 0, 0.78), 0 0 0 4px rgba(255, 255, 255, 0.18), 0 0 42px rgba(245, 158, 11, 0.36)'
                      : '0 10px 28px rgba(0, 0, 0, 0.52)',
                    transform: `scale(${tileScale})`,
                    zIndex: isActive ? 25 : 10,
                    opacity: tileOpacity,
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: 0,
                  }}
                >
                  {/* Rounded Live Media Frame */}
                  <div
                    style={{
                      position: 'relative',
                      flex: 1,
                      borderRadius: 12,
                      overflow: 'hidden',
                      backgroundColor: '#09090d',
                      filter: `brightness(${tileBrightness})`,
                    }}
                  >
                    <KenBurnsFrame
                      slot={slot}
                      colorPreset={colorPreset}
                      mediaFit={mediaFit}
                      motion={TILE_MOTIONS[slotIndex % TILE_MOTIONS.length]}
                      durationInFrames={durationInFrames}
                      intensity={isActive ? 1.05 : 0.75}
                    />

                    {/* Subtle bottom vignette inside each tile */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 32%, transparent 66%, rgba(0,0,0,0.62) 100%)',
                        pointerEvents: 'none',
                      }}
                    />

                    {/* Numbered Corner Badge (01–06) */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        padding: isVertical ? '5px 12px' : '4px 10px',
                        borderRadius: 9999,
                        backgroundColor: isActive
                          ? '#F59E0B'
                          : 'rgba(12, 12, 16, 0.78)',
                        border: isActive
                          ? '1.5px solid rgba(255, 255, 255, 0.85)'
                          : '1px solid rgba(255, 255, 255, 0.22)',
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: isVertical ? 18 : 15,
                        fontWeight: 800,
                        letterSpacing: '0.12em',
                        color: isActive ? '#0B0B0E' : '#FAF6EE',
                        boxShadow: isActive
                          ? '0 4px 16px rgba(245, 158, 11, 0.55)'
                          : '0 2px 10px rgba(0, 0, 0, 0.45)',
                      }}
                    >
                      {badgeNum}
                    </div>

                    {/* Active Frame Tag in Top-Right */}
                    {isActive && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          padding: isVertical ? '4px 10px' : '3px 9px',
                          borderRadius: 9999,
                          backgroundColor: 'rgba(11, 11, 14, 0.76)',
                          border: '1px solid rgba(251, 191, 36, 0.65)',
                          fontFamily: '"JetBrains Mono", monospace',
                          fontSize: isVertical ? 13 : 11,
                          fontWeight: 700,
                          letterSpacing: '0.16em',
                          color: '#FDE68A',
                        }}
                      >
                        ● SELECT
                      </div>
                    )}

                    {/* Micro Tile Label along bottom edge */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 14,
                        right: 14,
                        bottom: 10,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: isVertical ? 14 : 12,
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: isActive
                          ? '#FFFBEB'
                          : 'rgba(250, 246, 238, 0.68)',
                      }}
                    >
                      <span
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {slot.label}
                      </span>
                      <span style={{ color: isActive ? '#FBBF24' : 'rgba(250,246,238,0.45)' }}>
                        400TX
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Highlighted Tile Overlay Caption Card */}
      {activeSlot && (
        <div
          style={{
            position: 'absolute',
            left: isVertical ? 52 : 68,
            right: isVertical ? 52 : 68,
            bottom: isVertical ? 104 : 62,
            zIndex: 35,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            padding: isVertical ? '22px 26px' : '16px 24px',
            borderRadius: 18,
            backgroundColor: 'rgba(14, 14, 20, 0.86)',
            border: '1.5px solid rgba(251, 191, 36, 0.42)',
            backdropFilter: 'blur(14px)',
            boxShadow: '0 22px 54px rgba(0, 0, 0, 0.65)',
            transform: `translateY(${interpolate(spotlightEnter, [0, 1], [14, 0])}px)`,
          }}
        >
          {/* Active Number Pill */}
          <div
            style={{
              width: isVertical ? 64 : 52,
              height: isVertical ? 64 : 52,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #F59E0B 0%, #EA580C 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: isVertical ? 28 : 22,
              fontWeight: 800,
              color: '#0B0B0E',
              flexShrink: 0,
              boxShadow: '0 8px 24px rgba(245, 158, 11, 0.42)',
            }}
          >
            {String(activeIndex + 1).padStart(2, '0')}
          </div>

          {/* Highlighted Caption */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <AnimatedCaption
              key={activeSlot.id}
              text={activeSlot.caption}
              eyebrow={`FRAME ${String(activeIndex + 1).padStart(2, '0')} · ${activeSlot.label}`}
              fontTheme={fontTheme}
              variant="slide-up"
              align="left"
              size={isVertical ? 34 : 26}
              color="#FFFDF7"
              accentColor="#FBBF24"
              delay={0}
            />
          </div>

          {/* Mini 6-dot sequence indicator */}
          <div
            style={{
              display: 'flex',
              flexDirection: isVertical ? 'column' : 'row',
              gap: 6,
              flexShrink: 0,
            }}
          >
            {visibleSlots.map((slot, idx) => (
              <div
                key={`step-${slot.id}`}
                style={{
                  width: isVertical ? 7 : idx === activeIndex ? 22 : 8,
                  height: isVertical ? (idx === activeIndex ? 20 : 7) : 7,
                  borderRadius: 9999,
                  backgroundColor:
                    idx === activeIndex
                      ? '#FBBF24'
                      : idx < activeIndex
                        ? 'rgba(251, 191, 36, 0.48)'
                        : 'rgba(255, 255, 255, 0.2)',
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Bottom Contact Sheet Strip & Closing Note */}
      <div
        style={{
          position: 'absolute',
          bottom: isVertical ? 40 : 18,
          left: isVertical ? 52 : 68,
          right: isVertical ? 52 : 68,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: isVertical ? 15 : 13,
            letterSpacing: '0.2em',
            color: 'rgba(250, 246, 238, 0.5)',
          }}
        >
          PROOF SHEET · BENTO 01–06
        </div>

        {closingLine.trim() && (
          <div
            style={{
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 26 : 20,
              fontStyle: 'italic',
              color: '#FDE68A',
              opacity: Math.max(0.45, closingOpacity),
            }}
          >
            {closingLine}
          </div>
        )}
      </div>

      <FilmGrainOverlay opacity={0.1} scratches vignette={0.44} />
    </AbsoluteFill>
  );
};

export const contactSheetCollageTemplate: VideoTemplate = {
  id: 'contact-sheet-collage',
  compositionId: 'ContactSheetCollage',
  name: 'Film Contact Sheet Collage',
  category: 'collage',
  description:
    'Dynamic 2×3 asymmetric Bento film contact sheet playing all 6 numbered tiles simultaneously as a smooth spotlight ring and caption card cycle through every frame.',
  tags: ['Bento Grid', 'Contact Sheet', 'Spotlight Zoom'],
  accentGradient: 'linear-gradient(135deg, #18181b 0%, #c2410c 52%, #f59e0b 100%)',
  durationInFrames: 450,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: 'Roll 04 · Contact Sheet',
  defaultLocation: 'LISBON · KODAK 400TX',
  defaultClosingLine: 'Six frames worth printing.',
  slots: [
    {
      id: 'csc-1',
      label: 'Morning Tram',
      acceptedType: 'both',
      durationInFrames: 75,
      caption: 'First amber light across the cobblestone hill',
      transition: 'zoom',
      placeholderScene: 'coastal-film',
    },
    {
      id: 'csc-2',
      label: 'Terracotta Roofs',
      acceptedType: 'both',
      durationInFrames: 75,
      caption: 'Shadows stretching over warm clay tile',
      transition: 'zoom',
      placeholderScene: 'terracotta-morning',
    },
    {
      id: 'csc-3',
      label: 'Atlantic Breeze',
      acceptedType: 'both',
      durationInFrames: 75,
      caption: 'Salt mist rising off the golden overlook',
      transition: 'zoom',
      placeholderScene: 'amalfi-sunset',
    },
    {
      id: 'csc-4',
      label: 'Alpine Quiet',
      acceptedType: 'both',
      durationInFrames: 75,
      caption: 'Stillness caught between two shutter clicks',
      transition: 'zoom',
      placeholderScene: 'alpine-mist',
    },
    {
      id: 'csc-5',
      label: 'Blue Hour',
      acceptedType: 'both',
      durationInFrames: 75,
      caption: 'Streetlamps flickering on across the alley',
      transition: 'zoom',
      placeholderScene: 'kyoto-dusk',
    },
    {
      id: 'csc-6',
      label: 'Final Exposure',
      acceptedType: 'both',
      durationInFrames: 75,
      caption: 'Last frame before rewinding the roll',
      transition: 'zoom',
      placeholderScene: 'paris-boulevard',
    },
  ],
  component: ContactSheetCollage,
};
