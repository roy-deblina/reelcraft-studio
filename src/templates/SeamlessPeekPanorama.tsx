import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AnimatedCaption,
  BackgroundAudio,
  BlurredBackdrop,
  FilmGrainOverlay,
  KenBurnsFrame,
  LightLeakTransition,
} from '../components/video';
import { FONT_THEMES } from './styles';
import type {
  MediaSlot,
  TemplateRenderProps,
  VideoTemplate,
} from './types';

const DEFAULT_SLOTS: MediaSlot[] = [
  {
    id: 'spp-1',
    label: 'High Pass',
    acceptedType: 'both',
    durationInFrames: 90,
    caption: 'Morning mist parting across jagged limestone ridges',
    transition: 'slide',
    placeholderScene: 'alpine-mist',
  },
  {
    id: 'spp-2',
    label: 'Glacial Basin',
    acceptedType: 'both',
    durationInFrames: 90,
    caption: 'Mirror-still cobalt water catching the crisp alpine sky',
    transition: 'slide',
    placeholderScene: 'himalayan-lake',
  },
  {
    id: 'spp-3',
    label: 'Cliffside White',
    acceptedType: 'both',
    durationInFrames: 90,
    caption: 'Sun-bleached terraces glowing above the Aegean horizon',
    transition: 'slide',
    placeholderScene: 'santorini-white',
  },
  {
    id: 'spp-4',
    label: 'Coastal Highway',
    acceptedType: 'both',
    durationInFrames: 90,
    caption: 'Soft coastal haze drifting across winding sea turns',
    transition: 'slide',
    placeholderScene: 'coastal-film',
  },
  {
    id: 'spp-5',
    label: 'Golden Boulevard',
    acceptedType: 'both',
    durationInFrames: 90,
    caption: 'Warm amber dusk sweeping down timeless avenues',
    transition: 'slide',
    placeholderScene: 'paris-boulevard',
  },
  {
    id: 'spp-6',
    label: 'Desert Ridge',
    acceptedType: 'both',
    durationInFrames: 90,
    caption: 'Last golden light pouring over the endless horizon',
    transition: 'slide',
    placeholderScene: 'desert-gold',
  },
];

/**
 * Computes a continuous panoramic carousel strip position from 0 to (slotCount - 1)
 * with gentle hold micro-drifts and silky cubic glides between all 6 slides.
 */
function computePanoramaProgress(
  frame: number,
  durationInFrames: number,
  slotCount: number,
): number {
  if (slotCount <= 1) {
    return 0;
  }
  const transitions = slotCount - 1;
  const spanPerStep = durationInFrames / slotCount;
  const holdPortion = 0.58;
  const glidePortion = 1 - holdPortion;

  const rawStep = frame / spanPerStep;
  const currentStep = Math.min(transitions, Math.floor(rawStep));
  const localT = Math.min(1, Math.max(0, rawStep - currentStep));

  if (currentStep >= transitions) {
    return transitions;
  }

  if (localT < holdPortion) {
    const driftT = localT / holdPortion;
    return currentStep + driftT * 0.05;
  }

  const glideT = (localT - holdPortion) / glidePortion;
  const eased = Easing.inOut(Easing.cubic)(glideT);
  return currentStep + 0.05 + eased * 0.95;
}

export const SeamlessPeekPanorama: React.FC<TemplateRenderProps> = ({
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
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = aspectRatio === '9:16';
  const font = FONT_THEMES[fontTheme];
  const activeSlots = slots.length > 0 ? slots : DEFAULT_SLOTS;
  const count = activeSlots.length;

  const panProgress = computePanoramaProgress(frame, durationInFrames, count);
  const baseIdx = Math.min(count - 1, Math.floor(panProgress));
  const nextIdx = Math.min(count - 1, baseIdx + 1);
  const blendFactor = panProgress - baseIdx;
  const nearestIdx = Math.min(count - 1, Math.round(panProgress));

  // Warm light leak gently blooms mid-glide between frames
  const glidePeak =
    baseIdx !== nextIdx
      ? Math.sin(Math.min(1, Math.max(0, blendFactor)) * Math.PI) * 0.3
      : 0;

  // Connected Instagram-carousel geometry: main frame ~74% width so prev & next edges always peek crisply
  const cardWidth = Math.round(width * 0.74);
  const cardHeight = isVertical
    ? Math.round(height * 0.62)
    : Math.round(height * 0.66);
  const cardGap = Math.round(width * 0.032);
  const stride = cardWidth + cardGap;

  // Render slots plus wrapped ghost neighbors at -1 and count so both left & right peeks exist from Frame 0 to end
  const renderIndices: number[] = [];
  for (let i = -1; i <= count; i += 1) {
    renderIndices.push(i);
  }

  // Opening title visible immediately at Frame 0, gracefully fading after first hold
  const openerFadeOut = interpolate(frame, [56, 82], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Closing line reveal during final 70 frames
  const closingStart = Math.max(0, durationInFrames - 70);
  const closingOpacity = interpolate(
    frame,
    [closingStart, closingStart + 20],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  // Caption dips smoothly during rapid glide and locks crisply onto centered frame
  const distanceFromNearest = Math.abs(panProgress - nearestIdx);
  const captionLockOpacity = interpolate(
    distanceFromNearest,
    [0, 0.22, 0.44],
    [1, 0.86, 0.14],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const activeSlot = activeSlots[nearestIdx];

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0c10', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Synchronized crossfading BlurredBackdrop for seamless ambient color continuity */}
      <BlurredBackdrop
        slot={activeSlots[baseIdx]}
        colorPreset={colorPreset}
        blurPx={44}
        brightness={0.5}
        saturate={1.22}
        scale={1.22}
      />
      {nextIdx !== baseIdx && blendFactor > 0.01 && (
        <AbsoluteFill style={{ opacity: blendFactor }}>
          <BlurredBackdrop
            slot={activeSlots[nextIdx]}
            colorPreset={colorPreset}
            blurPx={44}
            brightness={0.5}
            saturate={1.22}
            scale={1.22}
          />
        </AbsoluteFill>
      )}

      {/* Soft top/bottom vignette scrim for clean carousel framing */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6,8,12,0.56) 0%, rgba(6,8,12,0.12) 24%, rgba(6,8,12,0.12) 76%, rgba(6,8,12,0.68) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Minimalist Panoramic Header & Millimeter Track */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 68 : 32,
          left: isVertical ? 54 : 74,
          right: isVertical ? 54 : 74,
          display: 'flex',
          flexDirection: 'column',
          gap: isVertical ? 18 : 10,
          pointerEvents: 'none',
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
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 21 : 18,
              fontWeight: 600,
              letterSpacing: '0.26em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.9)',
            }}
          >
            {location}
          </span>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 20 : 17,
              fontWeight: 600,
              letterSpacing: '0.2em',
              color: '#FDE68A',
            }}
          >
            <span>PANO</span>
            <span style={{ color: 'rgba(255,255,255,0.4)' }}>|</span>
            <span style={{ color: '#FFFFFF' }}>
              {String(nearestIdx + 1).padStart(2, '0')} /{' '}
              {String(count).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Panoramic ruler track with sliding playhead pill */}
        <div
          style={{
            position: 'relative',
            height: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              height: 1,
              backgroundColor: 'rgba(255, 255, 255, 0.22)',
            }}
          />
          {Array.from({ length: 25 }).map((_, tickIdx) => {
            const isMajor = tickIdx % 6 === 0;
            return (
              <div
                key={tickIdx}
                style={{
                  width: isMajor ? 1.5 : 1,
                  height: isMajor ? 12 : 6,
                  backgroundColor: isMajor
                    ? 'rgba(255, 255, 255, 0.56)'
                    : 'rgba(255, 255, 255, 0.24)',
                }}
              />
            );
          })}
          <div
            style={{
              position: 'absolute',
              left: `${(panProgress / Math.max(1, count - 1)) * 100}%`,
              transform: 'translateX(-50%)',
              width: 34,
              height: 5,
              borderRadius: 9999,
              backgroundColor: '#FDE68A',
              boxShadow: '0 0 14px rgba(253, 230, 138, 0.85)',
            }}
          />
        </div>
      </div>

      {/* Continuous Horizontal Panoramic Film Strip (Main 74% + Crisp Prev/Next Peeks) */}
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: cardHeight,
            marginTop: isVertical ? -14 : 10,
          }}
        >
          {renderIndices.map((virtualIdx) => {
            const distance = virtualIdx - panProgress;
            if (Math.abs(distance) > 1.75) {
              return null;
            }

            const slotIdx = ((virtualIdx % count) + count) % count;
            const slot = activeSlots[slotIdx];
            const absDist = Math.abs(distance);

            const translateX = distance * stride;
            const cardScale = interpolate(absDist, [0, 1], [1, 0.91], {
              extrapolateRight: 'clamp',
            });
            const cardOpacity = interpolate(
              absDist,
              [0, 0.9, 1.45],
              [1, 0.82, 0.55],
              { extrapolateRight: 'clamp' },
            );
            const innerParallaxX = -distance * (isVertical ? 26 : 38);
            const dimOverlay = interpolate(absDist, [0, 1], [0, 0.28], {
              extrapolateRight: 'clamp',
            });
            const cornerRadius = isVertical ? 24 : 20;

            return (
              <div
                key={`pano-card-${virtualIdx}`}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: cardWidth,
                  height: cardHeight,
                  transform: `translate3d(calc(-50% + ${translateX}px), -50%, 0) scale(${cardScale})`,
                  opacity: cardOpacity,
                  zIndex: Math.round(100 - absDist * 40),
                  borderRadius: cornerRadius,
                  overflow: 'hidden',
                  border:
                    absDist < 0.35
                      ? '1.5px solid rgba(255, 255, 255, 0.32)'
                      : '1px solid rgba(255, 255, 255, 0.18)',
                  boxShadow:
                    absDist < 0.35
                      ? '0 32px 84px rgba(0, 0, 0, 0.56)'
                      : '0 18px 46px rgba(0, 0, 0, 0.42)',
                }}
              >
                <KenBurnsFrame
                  slot={slot}
                  colorPreset={colorPreset}
                  mediaFit={mediaFit}
                  motion="drift"
                  durationInFrames={durationInFrames}
                  intensity={0.55}
                  translateX={innerParallaxX}
                  scale={1.06}
                  borderRadius={cornerRadius}
                />

                {/* Subtle inner hairline matte border */}
                <AbsoluteFill
                  style={{
                    borderRadius: cornerRadius,
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Subtle depth darkening on peeking side frames */}
                {dimOverlay > 0.01 && (
                  <AbsoluteFill
                    style={{
                      backgroundColor: `rgba(8, 10, 16, ${dimOverlay})`,
                      pointerEvents: 'none',
                    }}
                  />
                )}

                {/* Minimalist corner index & label tag inside each slide */}
                <div
                  style={{
                    position: 'absolute',
                    top: 22,
                    left: 24,
                    right: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    pointerEvents: 'none',
                  }}
                >
                  <span
                    style={{
                      padding: '6px 14px',
                      borderRadius: 9999,
                      backgroundColor: 'rgba(10, 12, 18, 0.52)',
                      border: '1px solid rgba(255, 255, 255, 0.22)',
                      backdropFilter: 'blur(8px)',
                      fontFamily: font.accentFamily,
                      fontSize: isVertical ? 16 : 15,
                      fontWeight: 600,
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: '#FFFFFF',
                    }}
                  >
                    {String(slotIdx + 1).padStart(2, '0')} · {slot.label}
                  </span>

                  <span
                    style={{
                      fontFamily: font.accentFamily,
                      fontSize: 14,
                      letterSpacing: '0.18em',
                      color: 'rgba(255, 255, 255, 0.78)',
                      textShadow: '0 2px 10px rgba(0,0,0,0.65)',
                    }}
                  >
                    {String(slotIdx + 1).padStart(2, '0')}/
                    {String(count).padStart(2, '0')}
                  </span>
                </div>

                {/* Opening Hero Title immediately visible at Frame 0 on slide 1 */}
                {virtualIdx === 0 && openerFadeOut > 0.01 && (
                  <AbsoluteFill
                    style={{
                      opacity: openerFadeOut,
                      justifyContent: 'flex-end',
                      padding: isVertical ? '44px 36px' : '34px 42px',
                      background:
                        'linear-gradient(180deg, transparent 42%, rgba(8,10,16,0.72) 100%)',
                      pointerEvents: 'none',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: font.accentFamily,
                          fontSize: isVertical ? 19 : 17,
                          fontWeight: 600,
                          letterSpacing: '0.26em',
                          textTransform: 'uppercase',
                          color: '#FDE68A',
                        }}
                      >
                        PANORAMIC CAROUSEL
                      </span>
                      <div
                        style={{
                          fontFamily: font.displayFamily,
                          fontSize: isVertical ? 62 : 56,
                          fontWeight: 700,
                          lineHeight: 1.08,
                          color: '#FFFFFF',
                          textShadow: '0 8px 28px rgba(0, 0, 0, 0.68)',
                        }}
                      >
                        {hookTitle}
                      </div>
                    </div>
                  </AbsoluteFill>
                )}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Bottom AnimatedCaption & Connected Carousel Dot Indicators */}
      <div
        style={{
          position: 'absolute',
          left: isVertical ? 56 : Math.round(width * 0.14),
          right: isVertical ? 56 : Math.round(width * 0.14),
          bottom: isVertical ? 72 : 30,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isVertical ? 20 : 12,
          pointerEvents: 'none',
        }}
      >
        {frame >= closingStart && closingLine.trim() ? (
          <div style={{ opacity: closingOpacity }}>
            <AnimatedCaption
              eyebrow={hookTitle}
              text={closingLine}
              fontTheme={fontTheme}
              variant="editorial"
              align="center"
              size={isVertical ? 44 : 36}
              color="#FFFFFF"
              accentColor="#FDE68A"
              delay={closingStart}
            />
          </div>
        ) : (
          <div
            style={{
              opacity: captionLockOpacity,
              transform: `translateY(${interpolate(captionLockOpacity, [0, 1], [10, 0])}px)`,
            }}
          >
            <AnimatedCaption
              text={activeSlot.caption}
              fontTheme={fontTheme}
              variant="slide-up"
              align="center"
              size={isVertical ? 36 : 30}
              color="rgba(255, 255, 255, 0.94)"
            />
          </div>
        )}

        {/* Carousel dot indicators */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {activeSlots.map((slot, idx) => {
            const closeness = Math.max(0, 1 - Math.abs(panProgress - idx));
            const dotWidth = interpolate(closeness, [0, 1], [8, 32]);
            const dotOpacity = interpolate(closeness, [0, 1], [0.34, 1]);
            return (
              <div
                key={slot.id}
                style={{
                  width: dotWidth,
                  height: 6,
                  borderRadius: 9999,
                  backgroundColor: closeness > 0.5 ? '#FDE68A' : '#FFFFFF',
                  opacity: dotOpacity,
                }}
              />
            );
          })}
        </div>
      </div>

      <LightLeakTransition intensity={glidePeak} hue="warm-gold" />
      <FilmGrainOverlay opacity={0.065} vignette={0.36} />
    </AbsoluteFill>
  );
};

export const seamlessPeekPanoramaTemplate: VideoTemplate = {
  id: 'seamless-peek-panorama',
  compositionId: 'SeamlessPeekPanorama',
  name: 'Seamless Peek Panorama',
  category: 'travel',
  description:
    'Continuous 6-slide horizontal panoramic carousel over a color-matched blurred backdrop—keeping the main frame at 74% width while previous and next slides peek crisply from both edges.',
  tags: ['Panorama', 'Carousel Peek', 'Parallax'],
  accentGradient:
    'linear-gradient(135deg, #0f766e 0%, #0284c7 52%, #38bdf8 100%)',
  durationInFrames: 540,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: 'Endless Horizons',
  defaultLocation: 'DOLOMITES · PANORAMA',
  defaultClosingLine: 'Keep moving forward.',
  slots: DEFAULT_SLOTS,
  component: SeamlessPeekPanorama,
};
