import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { KenBurnsMotion, TemplateRenderProps, VideoTemplate } from './types';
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

// Handmade deckled/torn paper polygon clip-paths for tactile variety across 6 cutouts
const TORN_OUTER_CLIPS = [
  'polygon(1.2% 2%, 9% 0.5%, 19% 2.2%, 31% 0.8%, 45% 2%, 58% 0.6%, 72% 2.1%, 86% 0.9%, 99% 2%, 98.4% 14%, 99.6% 29%, 98.2% 46%, 99.5% 63%, 98.3% 81%, 99.2% 98%, 88% 99.2%, 74% 97.8%, 59% 99.4%, 44% 97.9%, 28% 99.2%, 14% 97.6%, 1.2% 98.8%, 0.4% 82%, 1.8% 64%, 0.6% 45%, 1.9% 26%)',
  'polygon(1.6% 1.2%, 14% 2.4%, 27% 0.7%, 42% 2.1%, 56% 0.9%, 71% 2.3%, 84% 0.6%, 98.6% 1.8%, 99.5% 18%, 98% 35%, 99.4% 52%, 98.1% 71%, 99.3% 89%, 98.2% 98.6%, 84% 97.8%, 69% 99.3%, 53% 98%, 37% 99.4%, 21% 97.9%, 8% 99.1%, 0.8% 97.8%, 1.9% 79%, 0.5% 60%, 1.7% 39%, 0.6% 19%)',
  'polygon(0.8% 2.1%, 12% 0.6%, 24% 2%, 38% 0.9%, 52% 2.3%, 67% 0.7%, 81% 1.9%, 94% 0.8%, 99.2% 2.2%, 98.2% 21%, 99.6% 40%, 98.3% 58%, 99.4% 78%, 98.5% 98.4%, 85% 99.2%, 70% 97.7%, 55% 99.1%, 40% 97.8%, 24% 99.3%, 10% 97.9%, 1% 99%, 1.8% 76%, 0.5% 54%, 1.9% 32%, 0.7% 14%)',
  'polygon(1.5% 0.9%, 16% 2.2%, 30% 0.7%, 46% 2.1%, 62% 0.6%, 76% 2%, 91% 0.8%, 99% 1.9%, 98.1% 16%, 99.5% 34%, 98.4% 55%, 99.6% 74%, 98.3% 93%, 99% 98.8%, 82% 97.9%, 66% 99.2%, 49% 97.7%, 33% 99.3%, 18% 98%, 2% 99.1%, 0.6% 80%, 1.8% 61%, 0.5% 41%, 1.7% 22%)',
  'polygon(1% 1.8%, 11% 0.7%, 26% 2.2%, 41% 0.8%, 55% 2%, 69% 0.6%, 83% 2.1%, 98.8% 1.2%, 99.4% 20%, 98.1% 39%, 99.5% 59%, 98.2% 79%, 99.1% 98.5%, 86% 99.3%, 71% 97.8%, 56% 99.2%, 41% 97.9%, 25% 99.3%, 12% 97.7%, 1.2% 98.9%, 0.5% 77%, 1.9% 56%, 0.6% 35%, 1.8% 16%)',
  'polygon(1.4% 1.5%, 13% 2.3%, 29% 0.8%, 44% 2.1%, 60% 0.7%, 75% 2.2%, 89% 0.9%, 98.9% 2%, 98.3% 19%, 99.6% 38%, 98.2% 57%, 99.4% 76%, 98.4% 94%, 99% 98.6%, 83% 97.7%, 68% 99.2%, 52% 97.8%, 36% 99.3%, 20% 97.8%, 6% 99%, 0.9% 98%, 1.7% 78%, 0.5% 58%, 1.8% 36%, 0.7% 17%)',
];

const CARD_ANGLES = [-6.2, 5.4, -4.6, 5.8, -5.1, 2.8];
const CARD_OFFSETS_X = [-24, 26, -18, 22, -14, 4];
const CARD_OFFSETS_Y = [-14, 16, -8, 12, -10, 2];
const DATE_LABELS = ['AUG 12', 'AUG 13', 'AUG 14', 'AUG 15', 'AUG 16', 'AUG 17'];
const CARD_MOTIONS: KenBurnsMotion[] = [
  'zoom-in',
  'drift',
  'pan-left',
  'zoom-out',
  'pan-right',
  'drift',
];

export const TornPaperScrapbook: React.FC<TemplateRenderProps> = ({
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

  const activeIndex = segments.reduce(
    (acc, seg) => (frame >= seg.start ? seg.index : acc),
    0,
  );
  const activeSlot = visibleSlots[activeIndex] ?? visibleSlots[0];

  const cardWidth = isVertical ? 820 : 840;
  const cardHeight = isVertical ? 1040 : 620;

  const closingOpacity = interpolate(
    frame,
    [durationInFrames - 64, durationInFrames - 38],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#1b1612', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Soft Warm Blurred Backdrop driven by active scrapbook memory */}
      <BlurredBackdrop
        slot={activeSlot}
        colorPreset={colorPreset}
        blurPx={44}
        brightness={0.48}
        saturate={1.12}
        tintColor="rgba(38, 26, 16, 0.36)"
      />

      {/* Subtle Kraft Paper Dot-Grid Texture */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 244, 224, 0.09) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          pointerEvents: 'none',
        }}
      />

      {/* Top Scrapbook Header */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 72 : 34,
          left: 64,
          right: 64,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          zIndex: 40,
        }}
      >
        {location.trim() && (
          <div
            style={{
              padding: '6px 18px',
              backgroundColor: 'rgba(247, 240, 226, 0.15)',
              border: '1px solid rgba(247, 240, 226, 0.3)',
              borderRadius: 4,
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 18 : 15,
              letterSpacing: '0.26em',
              textTransform: 'uppercase',
              color: '#FDE68A',
              backdropFilter: 'blur(8px)',
            }}
          >
            {location}
          </div>
        )}
        {hookTitle.trim() && (
          <div
            style={{
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 56 : 40,
              fontWeight: 700,
              color: '#FFF9F0',
              textAlign: 'center',
              textShadow: '0 8px 28px rgba(15, 10, 6, 0.55)',
            }}
          >
            {hookTitle}
          </div>
        )}
      </div>

      {/* Layered Diagonal Torn-Paper Polaroid Cutout Stack */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: isVertical ? 82 : 46,
          zIndex: 20,
        }}
      >
        {segments.map((seg) => {
          const idx = seg.index;
          if (idx > 0 && frame < seg.start) {
            return null;
          }

          const localFrame = Math.max(0, frame - seg.start);
          const enter =
            idx === 0
              ? spring({
                  frame: localFrame + 10,
                  fps,
                  config: { damping: 17, stiffness: 135, mass: 0.85 },
                })
              : spring({
                  frame: localFrame,
                  fps,
                  config: { damping: 14, stiffness: 140, mass: 0.82 },
                });

          const isCurrent = idx === activeIndex;
          const depthBehind = Math.max(0, activeIndex - idx);
          const targetAngle = CARD_ANGLES[idx % CARD_ANGLES.length];
          const offsetX = CARD_OFFSETS_X[idx % CARD_OFFSETS_X.length];
          const offsetY = CARD_OFFSETS_Y[idx % CARD_OFFSETS_Y.length];
          const clipPath = TORN_OUTER_CLIPS[idx % TORN_OUTER_CLIPS.length];
          const dateLabel = DATE_LABELS[idx % DATE_LABELS.length];

          // Diagonal swoop-in from alternating top-left / top-right corners
          const fromSide = idx % 2 === 0 ? -1 : 1;
          const startY = idx === 0 ? 24 : -320;
          const startX = idx === 0 ? offsetX : fromSide * 180;
          const translateY = interpolate(enter, [0, 1], [startY, offsetY]);
          const translateX = interpolate(enter, [0, 1], [startX, offsetX]);
          const rotate = interpolate(
            enter,
            [0, 1],
            [targetAngle + fromSide * 10, targetAngle],
          );
          const scale =
            interpolate(enter, [0, 1], [idx === 0 ? 1.03 : 1.15, 1]) -
            depthBehind * 0.022;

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
                    : interpolate(enter, [0, 0.22, 1], [0, 1, 1], {
                        extrapolateRight: 'clamp',
                      }),
                filter: `drop-shadow(0 28px 48px rgba(10, 6, 2, ${isCurrent ? 0.64 : 0.4}))`,
                zIndex: 10 + idx,
              }}
            >
              {/* Off-white Torn Paper Backing Border */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#F6F0E4',
                  clipPath,
                  padding: isVertical
                    ? '26px 24px 136px 24px'
                    : '20px 22px 104px 22px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Subtle Paper Fiber Sheen */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.48) 0%, transparent 45%, rgba(168,140,104,0.16) 100%)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Inner Jagged Deckled Photo Window */}
                <div
                  style={{
                    position: 'relative',
                    flex: 1,
                    overflow: 'hidden',
                    clipPath:
                      TORN_OUTER_CLIPS[(idx + 2) % TORN_OUTER_CLIPS.length],
                    backgroundColor: '#161412',
                  }}
                >
                  <KenBurnsFrame
                    slot={seg.slot}
                    colorPreset={colorPreset}
                    mediaFit={mediaFit}
                    motion={CARD_MOTIONS[idx % CARD_MOTIONS.length]}
                    durationInFrames={durationInFrames}
                    intensity={0.85}
                  />

                  {/* Subtle Film Date Watermark Corner */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 14,
                      right: 16,
                      padding: '4px 10px',
                      borderRadius: 4,
                      backgroundColor: 'rgba(18, 14, 10, 0.56)',
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: isVertical ? 14 : 12,
                      letterSpacing: '0.16em',
                      color: '#FDE68A',
                    }}
                  >
                    {dateLabel}
                  </div>
                </div>

                {/* Handwritten Date Label + Editable Slide Caption on Torn Chin */}
                <div
                  style={{
                    position: 'absolute',
                    left: 32,
                    right: 32,
                    bottom: isVertical ? 20 : 14,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: '"Caveat", "Playfair Display", cursive',
                        fontSize: isVertical ? 32 : 26,
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        color: '#9A3412',
                        lineHeight: 1,
                      }}
                    >
                      {dateLabel} · {seg.slot.label}
                    </span>
                    <span
                      style={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: isVertical ? 15 : 13,
                        letterSpacing: '0.16em',
                        color: 'rgba(68, 52, 38, 0.56)',
                      }}
                    >
                      0{idx + 1}/0{visibleSlots.length}
                    </span>
                  </div>

                  <AnimatedCaption
                    text={seg.slot.caption}
                    fontTheme="handwritten"
                    variant="handwritten"
                    align="left"
                    size={isVertical ? 40 : 32}
                    color="#2A221B"
                    accentColor="#9A3412"
                    delay={0}
                    style={{
                      textShadow: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Translucent Masking Tape Accent — Top Corner */}
              <div
                style={{
                  position: 'absolute',
                  top: -18,
                  ...(idx % 2 === 0 ? { left: 48 } : { right: 48 }),
                  width: isVertical ? 162 : 142,
                  height: 38,
                  backgroundColor: 'rgba(248, 229, 185, 0.74)',
                  borderLeft: '2px dashed rgba(210, 180, 128, 0.48)',
                  borderRight: '2px dashed rgba(210, 180, 128, 0.48)',
                  transform: `rotate(${idx % 2 === 0 ? -15 : 14}deg)`,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
                  pointerEvents: 'none',
                }}
              />

              {/* Translucent Masking Tape Accent — Opposite Bottom Corner */}
              <div
                style={{
                  position: 'absolute',
                  bottom: -14,
                  ...(idx % 2 === 0 ? { right: 54 } : { left: 54 }),
                  width: isVertical ? 148 : 132,
                  height: 36,
                  backgroundColor: 'rgba(246, 224, 178, 0.7)',
                  borderLeft: '2px dashed rgba(210, 180, 128, 0.48)',
                  borderRight: '2px dashed rgba(210, 180, 128, 0.48)',
                  transform: `rotate(${idx % 2 === 0 ? -11 : 12}deg)`,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Subtle Shutter-Flash Transitions on Every Card Drop */}
      {segments.map((seg) => (
        <Sequence
          key={`flash-${seg.slot.id}`}
          from={seg.start}
          durationInFrames={16}
        >
          <LightLeakTransition
            durationInFrames={16}
            entryFrames={12}
            exitFrames={0}
            hue={seg.index % 2 === 0 ? 'warm-gold' : 'amber'}
            whiteFlash={seg.index > 0}
          />
        </Sequence>
      ))}

      {/* Bottom Progress Dots & Torn Closing Stamp */}
      <div
        style={{
          position: 'absolute',
          bottom: isVertical ? 72 : 28,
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
              padding: '10px 28px',
              backgroundColor: 'rgba(246, 240, 228, 0.94)',
              clipPath: TORN_OUTER_CLIPS[1],
              fontFamily: '"Caveat", "Playfair Display", cursive',
              fontSize: isVertical ? 36 : 28,
              fontWeight: 700,
              color: '#2B2118',
              boxShadow: '0 10px 26px rgba(0, 0, 0, 0.35)',
            }}
          >
            {closingLine}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          {visibleSlots.map((slot, idx) => (
            <div
              key={`dot-${slot.id}`}
              style={{
                width: idx === activeIndex ? 28 : 9,
                height: 9,
                borderRadius: 9999,
                backgroundColor:
                  idx <= activeIndex
                    ? '#FDE68A'
                    : 'rgba(255, 248, 236, 0.28)',
              }}
            />
          ))}
        </div>
      </div>

      <FilmGrainOverlay opacity={0.08} vignette={0.42} warmVignette />
    </AbsoluteFill>
  );
};

export const tornPaperScrapbookTemplate: VideoTemplate = {
  id: 'torn-paper-scrapbook',
  compositionId: 'TornPaperScrapbook',
  name: 'Diagonal Torn-Paper Scrapbook',
  category: 'collage',
  description:
    'Layered diagonally angled torn-paper Polaroid cutouts dropping in with spring physics, translucent masking tape accents, handwritten date labels, and shutter-flash transitions.',
  tags: ['Torn Paper', 'Scrapbook', 'Shutter Flash'],
  accentGradient: 'linear-gradient(135deg, #78350f 0%, #c2410c 52%, #fde68a 100%)',
  durationInFrames: 480,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: 'Pages From Summer',
  defaultLocation: 'TUSCANY · JOURNAL 08',
  defaultClosingLine: 'Kept between torn pages.',
  slots: [
    {
      id: 'tps-1',
      label: 'Sunlit Courtyard',
      acceptedType: 'both',
      durationInFrames: 80,
      caption: 'Warm espresso & sunlit terracotta walls',
      transition: 'flash',
      placeholderScene: 'terracotta-morning',
    },
    {
      id: 'tps-2',
      label: 'Cliffside Sunset',
      acceptedType: 'both',
      durationInFrames: 80,
      caption: 'Golden hour drifting over the sea',
      transition: 'flash',
      placeholderScene: 'amalfi-sunset',
    },
    {
      id: 'tps-3',
      label: 'Salt Air Drive',
      acceptedType: 'both',
      durationInFrames: 80,
      caption: 'Windows down along the open coast',
      transition: 'flash',
      placeholderScene: 'coastal-film',
    },
    {
      id: 'tps-4',
      label: 'White Cliffs',
      acceptedType: 'both',
      durationInFrames: 80,
      caption: 'Sun-bleached steps above cobalt water',
      transition: 'flash',
      placeholderScene: 'santorini-white',
    },
    {
      id: 'tps-5',
      label: 'Pine Overlook',
      acceptedType: 'both',
      durationInFrames: 80,
      caption: 'Quiet breeze beneath tall evergreens',
      transition: 'flash',
      placeholderScene: 'nordic-pine',
    },
    {
      id: 'tps-6',
      label: 'Golden Boulevard',
      acceptedType: 'both',
      durationInFrames: 80,
      caption: 'Holding onto the last warm dusk',
      transition: 'flash',
      placeholderScene: 'paris-boulevard',
    },
  ],
  component: TornPaperScrapbook,
};
