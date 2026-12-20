import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {
  KenBurnsMotion,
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
  LightLeakTransition,
  computeSlotSegments,
} from '../components/video';

// Jagged ripped-paper bottom & side edges for authentic torn Polaroid prints
const RIPPED_POLAROID_CLIPS = [
  'polygon(0.8% 0.6%, 99.2% 0.6%, 98.6% 18%, 99.7% 34%, 98.4% 52%, 99.6% 70%, 98.2% 86%, 99.1% 96.4%, 91% 98.8%, 83% 96.2%, 74% 99.1%, 64% 96.6%, 55% 99.3%, 45% 96.4%, 36% 99%, 27% 96.5%, 18% 99.2%, 9% 96.8%, 1.2% 98.5%, 0.4% 83%, 1.7% 65%, 0.5% 47%, 1.6% 28%)',
  'polygon(1% 0.5%, 99% 0.5%, 99.6% 22%, 98.3% 41%, 99.5% 60%, 98.2% 79%, 99.2% 97.4%, 89% 96.1%, 80% 99.1%, 70% 96.4%, 61% 99.2%, 51% 96.2%, 41% 99%, 31% 96.5%, 22% 99.3%, 12% 96.6%, 2.4% 98.9%, 1.5% 81%, 0.4% 62%, 1.7% 43%, 0.6% 24%)',
  'polygon(0.7% 0.6%, 99.3% 0.6%, 98.5% 19%, 99.6% 38%, 98.3% 57%, 99.5% 75%, 98.4% 96.8%, 92% 99%, 82% 96.3%, 72% 98.9%, 63% 96.5%, 53% 99.4%, 43% 96.7%, 34% 99.1%, 24% 96.4%, 14% 98.8%, 5% 96.5%, 0.9% 98.2%, 1.8% 79%, 0.5% 59%, 1.7% 39%, 0.5% 19%)',
  'polygon(1.1% 0.5%, 98.9% 0.5%, 99.5% 24%, 98.2% 45%, 99.6% 64%, 98.4% 83%, 99.1% 97.8%, 88% 96.2%, 78% 99.2%, 68% 96.5%, 58% 99%, 48% 96.3%, 38% 99.2%, 28% 96.6%, 18% 99.1%, 8% 96.4%, 1.3% 98.6%, 0.5% 80%, 1.8% 61%, 0.5% 40%, 1.6% 21%)',
];

const STACK_ANGLES = [-5.6, 4.8, -3.4, 6.0, -4.5, 3.7, -1.6];
const STACK_OFFSETS_X = [-32, 34, -22, 28, -26, 20, 0];
const STACK_OFFSETS_Y = [-18, 16, -12, 18, -10, 12, 0];
const PHOTO_MOTIONS: KenBurnsMotion[] = [
  'zoom-in',
  'drift',
  'pan-right',
  'zoom-out',
  'pan-left',
  'zoom-in',
  'drift',
];

export const RippedPolaroidTemplate: React.FC<TemplateRenderProps> = ({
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

  const visibleSlots = slots.slice(0, 7);
  const segments = computeSlotSegments(visibleSlots, durationInFrames);

  const activeIndex = segments.reduce(
    (acc, seg) => (frame >= seg.start ? seg.index : acc),
    0,
  );
  const activeSlot = visibleSlots[activeIndex] ?? visibleSlots[0];

  const cardWidth = isVertical ? 800 : 640;
  const photoHeight = isVertical ? 780 : 480;
  const chinHeight = isVertical ? 206 : 152;
  const paddingSide = isVertical ? 30 : 24;
  const paddingTop = isVertical ? 30 : 22;
  const cardHeight = paddingTop + photoHeight + chinHeight;

  const closingOpacity = interpolate(
    frame,
    [durationInFrames - 60, durationInFrames - 34],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#12100e', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Warm Ambient Blurred Backdrop driven by the top stacked Polaroid */}
      <BlurredBackdrop
        slot={activeSlot}
        colorPreset={colorPreset}
        blurPx={44}
        brightness={0.44}
        saturate={1.14}
        tintColor="rgba(26, 18, 12, 0.36)"
      />

      {/* Subtle Tactile Desk Grain Pattern */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 244, 224, 0.07) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          pointerEvents: 'none',
        }}
      />

      {/* Top Title & Location Header */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 78 : 32,
          left: 64,
          right: 64,
          textAlign: 'center',
          zIndex: 40,
        }}
      >
        {location.trim() && (
          <div
            style={{
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 18 : 15,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'rgba(255, 238, 214, 0.82)',
              marginBottom: 6,
            }}
          >
            {location}
          </div>
        )}
        {hookTitle.trim() && (
          <div
            style={{
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 54 : 40,
              fontWeight: 700,
              color: '#FFF9F0',
              textShadow: '0 8px 28px rgba(0, 0, 0, 0.55)',
            }}
          >
            {hookTitle}
          </div>
        )}
      </div>

      {/* Fast-Stacking 7-Card Ripped Polaroid Photo Dump */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: isVertical ? 82 : 44,
          zIndex: 20,
        }}
      >
        {segments.map((seg) => {
          const idx = seg.index;
          if (idx > 0 && frame < seg.start) {
            return null;
          }

          const localFrame = Math.max(0, frame - seg.start);
          // Punchy high-retention spring drop-in on every stacked Polaroid
          const dropSpring =
            idx === 0
              ? spring({
                  frame: localFrame + 10,
                  fps,
                  config: { damping: 16, stiffness: 185, mass: 0.72 },
                })
              : spring({
                  frame: localFrame,
                  fps,
                  config: { damping: 14, stiffness: 210, mass: 0.68 },
                });

          const isTopCard = idx === activeIndex;
          const depthBehind = Math.max(0, activeIndex - idx);
          const targetAngle = STACK_ANGLES[idx % STACK_ANGLES.length];
          const targetX = STACK_OFFSETS_X[idx % STACK_OFFSETS_X.length];
          const targetY = STACK_OFFSETS_Y[idx % STACK_OFFSETS_Y.length];
          const clipPath =
            RIPPED_POLAROID_CLIPS[idx % RIPPED_POLAROID_CLIPS.length];

          const fromSide = idx % 2 === 0 ? -1 : 1;
          const translateY =
            idx === 0
              ? interpolate(dropSpring, [0, 1], [18, targetY])
              : interpolate(dropSpring, [0, 1], [-420, targetY]);
          const translateX =
            idx === 0
              ? targetX
              : interpolate(dropSpring, [0, 1], [fromSide * 190, targetX]);
          const rotate = interpolate(
            dropSpring,
            [0, 1],
            [targetAngle + fromSide * 14, targetAngle],
          );
          const scale =
            interpolate(dropSpring, [0, 1], [idx === 0 ? 1.03 : 1.18, 1]) -
            depthBehind * 0.018;

          return (
            <div
              key={seg.slot.id}
              style={{
                position: 'absolute',
                width: cardWidth,
                height: cardHeight,
                transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                opacity:
                  idx === 0
                    ? 1
                    : interpolate(dropSpring, [0, 0.2, 1], [0, 1, 1], {
                        extrapolateRight: 'clamp',
                      }),
                filter: `drop-shadow(0 28px 46px rgba(8, 5, 2, ${isTopCard ? 0.66 : 0.42}))`,
                zIndex: 10 + idx,
              }}
            >
              {/* Ripped-Edge Instant Polaroid Print */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#FAF5EB',
                  clipPath,
                  padding: `${paddingTop}px ${paddingSide}px 0 ${paddingSide}px`,
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                }}
              >
                {/* Subtle Tactile Paper Fiber Texture & Sheen */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(138deg, rgba(255,255,255,0.52) 0%, transparent 45%, rgba(164,140,108,0.16) 100%)',
                    pointerEvents: 'none',
                    zIndex: 4,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage:
                      'radial-gradient(rgba(96, 76, 52, 0.06) 0.8px, transparent 0.8px)',
                    backgroundSize: '6px 6px',
                    pointerEvents: 'none',
                    zIndex: 4,
                  }}
                />

                {/* Glossy Instant Film Photo Window */}
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: photoHeight,
                    overflow: 'hidden',
                    borderRadius: 3,
                    backgroundColor: '#121216',
                    boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.48)',
                  }}
                >
                  <KenBurnsFrame
                    slot={seg.slot}
                    colorPreset={colorPreset}
                    mediaFit={mediaFit}
                    motion={PHOTO_MOTIONS[idx % PHOTO_MOTIONS.length]}
                    durationInFrames={durationInFrames}
                    intensity={0.9}
                  />

                  {/* Glossy Film Specular Reflection */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(118deg, rgba(255,255,255,0.15) 0%, transparent 32%, transparent 82%, rgba(0,0,0,0.2) 100%)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>

                {/* Classic Polaroid Chin with Customizable Handwritten Caption */}
                <div
                  style={{
                    height: chinHeight,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '0 18px 14px 18px',
                    position: 'relative',
                    zIndex: 5,
                  }}
                >
                  <AnimatedCaption
                    text={seg.slot.caption}
                    fontTheme="handwritten"
                    variant="handwritten"
                    align="center"
                    size={isVertical ? 44 : 34}
                    color="#221D18"
                    accentColor="#9A3412"
                    delay={0}
                    style={{
                      textShadow: 'none',
                    }}
                  />

                  <div
                    style={{
                      position: 'absolute',
                      left: 18,
                      bottom: 22,
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: isVertical ? 14 : 12,
                      letterSpacing: '0.16em',
                      color: 'rgba(60, 48, 38, 0.5)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {seg.slot.label}
                  </div>

                  <div
                    style={{
                      position: 'absolute',
                      right: 18,
                      bottom: 22,
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: isVertical ? 14 : 12,
                      letterSpacing: '0.18em',
                      color: 'rgba(60, 48, 38, 0.52)',
                    }}
                  >
                    {String(idx + 1).padStart(2, '0')} /{' '}
                    {String(visibleSlots.length).padStart(2, '0')}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Crisp Camera Flash on Each Stacked Polaroid Drop */}
      {segments.map((seg) =>
        seg.index > 0 ? (
          <Sequence
            key={`dump-flash-${seg.slot.id}`}
            from={seg.start}
            durationInFrames={12}
          >
            <LightLeakTransition
              durationInFrames={12}
              entryFrames={9}
              exitFrames={0}
              hue="warm-gold"
              whiteFlash
            />
          </Sequence>
        ) : null,
      )}

      {/* Bottom Closing Note & 7-Frame Stack Indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: isVertical ? 76 : 30,
          left: 64,
          right: 64,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          zIndex: 40,
        }}
      >
        {closingLine.trim() && (
          <div
            style={{
              opacity: closingOpacity,
              transform: `translateY(${interpolate(closingOpacity, [0, 1], [14, 0])}px)`,
              fontFamily: font.displayFamily,
              fontStyle: 'italic',
              fontSize: isVertical ? 34 : 26,
              color: '#FFF4E0',
              textShadow: '0 6px 24px rgba(0, 0, 0, 0.68)',
            }}
          >
            {closingLine}
          </div>
        )}

        <div style={{ display: 'flex', gap: 9 }}>
          {visibleSlots.map((slot, idx) => (
            <div
              key={`ind-${slot.id}`}
              style={{
                width: idx === activeIndex ? 28 : 9,
                height: 6,
                borderRadius: 9999,
                backgroundColor:
                  idx <= activeIndex
                    ? '#FAF5EB'
                    : 'rgba(250, 245, 235, 0.28)',
              }}
            />
          ))}
        </div>
      </div>

      <FilmGrainOverlay opacity={0.09} vignette={0.46} warmVignette />
    </AbsoluteFill>
  );
};

export const rippedPolaroidTemplate: VideoTemplate = {
  id: 'ripped-polaroid',
  compositionId: 'RippedPolaroid',
  name: 'Ripped Polaroid Photo Dump',
  category: 'collage',
  description:
    'High-retention fast-stacking Polaroid photo dump with jagged ripped-paper bottom and side edges, tactile paper texture, punchy spring drop-ins, and handwritten chin captions.',
  tags: ['Photo Dump', 'Ripped Polaroid', 'Fast Stack'],
  accentGradient: 'linear-gradient(135deg, #292524 0%, #b45309 52%, #fef3c7 100%)',
  durationInFrames: 480,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: 'Summer Photo Dump',
  defaultLocation: 'POLAROID SX-70 · 07 PRINTS',
  defaultClosingLine: 'Some moments stay forever.',
  slots: [
    {
      id: 'rpl-1',
      label: 'Ocean Drive',
      acceptedType: 'both',
      durationInFrames: 68,
      caption: 'Salt on the lens, sun on our backs',
      transition: 'flash',
      placeholderScene: 'coastal-film',
    },
    {
      id: 'rpl-2',
      label: 'Cliffside Amber',
      acceptedType: 'both',
      durationInFrames: 68,
      caption: 'Caught right before the sky turned gold',
      transition: 'flash',
      placeholderScene: 'amalfi-sunset',
    },
    {
      id: 'rpl-3',
      label: 'Morning Espresso',
      acceptedType: 'both',
      durationInFrames: 68,
      caption: 'Quiet coffee & handwritten postcards',
      transition: 'flash',
      placeholderScene: 'terracotta-morning',
    },
    {
      id: 'rpl-4',
      label: 'Aegean White',
      acceptedType: 'both',
      durationInFrames: 68,
      caption: 'Blue domes and barefoot afternoons',
      transition: 'flash',
      placeholderScene: 'santorini-white',
    },
    {
      id: 'rpl-5',
      label: 'Dusk Lanterns',
      acceptedType: 'both',
      durationInFrames: 68,
      caption: 'Evening glow across quiet rooftops',
      transition: 'flash',
      placeholderScene: 'kyoto-dusk',
    },
    {
      id: 'rpl-6',
      label: 'Pacific Cove',
      acceptedType: 'both',
      durationInFrames: 68,
      caption: 'Last swim before the golden tide',
      transition: 'flash',
      placeholderScene: 'pacific-blue',
    },
    {
      id: 'rpl-7',
      label: 'Paris Dusk',
      acceptedType: 'both',
      durationInFrames: 72,
      caption: 'One last Polaroid before heading home',
      transition: 'flash',
      placeholderScene: 'paris-boulevard',
    },
  ],
  component: RippedPolaroidTemplate,
};
