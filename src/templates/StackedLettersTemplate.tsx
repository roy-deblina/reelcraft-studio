import React from 'react';
import {
  AbsoluteFill,
  Easing,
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
} from '../components/video';
import { FONT_THEMES } from './styles';
import type {
  KenBurnsMotion,
  MediaSlot,
  TemplateRenderProps,
  VideoTemplate,
} from './types';

const DEFAULT_SLOTS: MediaSlot[] = [
  {
    id: 'sl-1',
    label: 'Pangong Lake',
    acceptedType: 'both',
    durationInFrames: 120,
    caption: 'Sapphire glacial waters shimmering beneath high passes',
    transition: 'zoom',
    placeholderScene: 'himalayan-lake',
  },
  {
    id: 'sl-2',
    label: 'Khardung Ridge',
    acceptedType: 'both',
    durationInFrames: 120,
    caption: 'Snow-dusted peaks piercing crisp mountain air',
    transition: 'cut',
    placeholderScene: 'snowy-peaks',
  },
  {
    id: 'sl-3',
    label: 'Nubra Dunes',
    acceptedType: 'both',
    durationInFrames: 120,
    caption: 'Golden desert valleys ringed by towering granite walls',
    transition: 'cut',
    placeholderScene: 'desert-gold',
  },
  {
    id: 'sl-4',
    label: 'Morning Mist',
    acceptedType: 'both',
    durationInFrames: 120,
    caption: 'Low clouds drifting silently across alpine ridges',
    transition: 'cut',
    placeholderScene: 'alpine-mist',
  },
  {
    id: 'sl-5',
    label: 'Valley Overlook',
    acceptedType: 'both',
    durationInFrames: 120,
    caption: 'Winding mountain roads glowing in amber autumn light',
    transition: 'cut',
    placeholderScene: 'autumn-train',
  },
  {
    id: 'sl-6',
    label: 'Sunset Summit',
    acceptedType: 'both',
    durationInFrames: 120,
    caption: 'Last warm horizon light settling above the clouds',
    transition: 'fade',
    placeholderScene: 'amalfi-sunset',
  },
];

const STRIP_MOTIONS: KenBurnsMotion[] = [
  'zoom-in',
  'pan-right',
  'drift',
  'zoom-out',
  'pan-left',
  'drift',
];

const PHASE_2_START = 245;

function resolveDestinationLetters(
  destinationWord?: string,
  hookTitle?: string,
): { word: string; letters: string[] } {
  const cleaned = (destinationWord || hookTitle || 'LADAKH')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 8);
  const word = cleaned.length < 2 ? 'LADAKH' : cleaned;
  return { word, letters: word.split('') };
}

export const StackedLettersTemplate: React.FC<TemplateRenderProps> = ({
  aspectRatio,
  slots,
  hookTitle,
  location,
  destinationWord,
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

  const { word, letters } = resolveDestinationLetters(
    destinationWord,
    hookTitle,
  );
  const letterCount = letters.length;
  const clampedCount = Math.max(4, Math.min(8, letterCount));

  // Stagger ~22 frames apart (auto-fitted for 7–8 letter words so every letter pops cleanly before Phase 2)
  const staggerFrames =
    letterCount <= 6
      ? 22
      : Math.max(15, Math.floor(136 / Math.max(1, letterCount - 1)));

  // Phase 1 -> Phase 2 hero reveal transition centered around Frame 245
  const heroRevealProgress = interpolate(
    frame,
    [PHASE_2_START - 12, PHASE_2_START + 10],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );

  // Subtle outward zoom of the strip matrix right as the hero clip expands full-bleed
  const stripsExitScale = interpolate(heroRevealProgress, [0, 1], [1, 1.14]);
  const stripsOpacity = interpolate(heroRevealProgress, [0, 0.85], [1, 0], {
    extrapolateRight: 'clamp',
  });

  // Hero clip zooms smoothly into place from Phase 2 start through final frame
  const heroContainerScale = interpolate(
    heroRevealProgress,
    [0, 1],
    [1.18, 1],
  );

  // Luminous light leak peaking right on the Phase 1 -> Phase 2 transition at Frame 245
  const transitionLeakIntensity =
    frame >= PHASE_2_START - 14 && frame <= PHASE_2_START + 20
      ? Math.sin(
          interpolate(
            frame,
            [PHASE_2_START - 14, PHASE_2_START + 20],
            [0, Math.PI],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            },
          ),
        ) * 0.85
      : 0;

  // Dynamic bold letter sizing cleanly scaled for 4..8 strips in both 9:16 and 16:9
  const letterFontSize = isVertical
    ? Math.round(Math.min(186, (height / clampedCount) * 0.62))
    : Math.round(Math.min(200, (width / clampedCount) * 0.56));

  const heroSlot = activeSlots[0];
  const heroDuration = Math.max(48, durationInFrames - (PHASE_2_START - 12));

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0d12', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* PHASE 2 BASE: Full-bleed Hero Clip (slots[0]) ready beneath & zooming cleanly at Frame 245 */}
      {frame >= PHASE_2_START - 14 && (
        <AbsoluteFill
          style={{
            opacity: heroRevealProgress,
            transform: `scale(${heroContainerScale})`,
            transformOrigin: 'center center',
          }}
        >
          <KenBurnsFrame
            slot={heroSlot}
            colorPreset={colorPreset}
            mediaFit={mediaFit}
            motion="zoom-in"
            durationInFrames={heroDuration}
            intensity={1.1}
          />

          {/* Cinematic tonal scrim for crisp full-word + closing caption legibility */}
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(180deg, rgba(8,10,16,0.34) 0%, rgba(8,10,16,0.16) 40%, rgba(8,10,16,0.72) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Full Destination Word + Closing Line reveal */}
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              padding: isVertical ? '0 64px' : '0 140px',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: isVertical ? 24 : 18,
                textAlign: 'center',
              }}
            >
              <AnimatedCaption
                eyebrow={location}
                text={word}
                fontTheme={fontTheme}
                variant="editorial"
                align="center"
                size={isVertical ? 114 : 108}
                color="#FFFFFF"
                accentColor="#FDE68A"
                uppercase
                delay={PHASE_2_START + 4}
              />

              <div
                style={{
                  width: 84,
                  height: 2,
                  backgroundColor: 'rgba(253, 230, 138, 0.85)',
                  opacity: interpolate(
                    frame,
                    [PHASE_2_START + 12, PHASE_2_START + 26],
                    [0, 1],
                    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                  ),
                }}
              />

              {closingLine.trim() && (
                <AnimatedCaption
                  text={closingLine}
                  fontTheme={fontTheme}
                  variant="slide-up"
                  align="center"
                  size={isVertical ? 44 : 40}
                  color="rgba(255, 249, 238, 0.94)"
                  delay={PHASE_2_START + 16}
                />
              )}
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* PHASE 1 (Frames 0-245): Simultaneous Split Video/Photo Strips with Sequential Popping Letters */}
      {stripsOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: stripsOpacity,
            transform: `scale(${stripsExitScale})`,
            transformOrigin: 'center center',
            display: 'flex',
            flexDirection: isVertical ? 'column' : 'row',
          }}
        >
          {letters.map((char, idx) => {
            const slot = activeSlots[idx % activeSlots.length];
            const motion = STRIP_MOTIONS[idx % STRIP_MOTIONS.length];
            const popStart = idx * staggerFrames;
            const localPopFrame = Math.max(0, frame - popStart);
            const hasTriggered = frame >= popStart;

            // Crisp spring pop-in & zoom-out choreography for each letter
            const popSpring = spring({
              frame: idx === 0 ? frame + 2 : localPopFrame,
              fps,
              config: { damping: 14, stiffness: 210, mass: 0.7 },
            });

            // Starts larger (1.68x) and zooms out crisply into resting bold scale (1.0x)
            const letterScale = hasTriggered
              ? interpolate(popSpring, [0, 1], [1.68, 1])
              : 1.85;
            const letterOpacity = hasTriggered
              ? idx === 0
                ? interpolate(frame, [0, 6], [0.6, 1], {
                    extrapolateRight: 'clamp',
                  })
                : interpolate(localPopFrame, [0, 7], [0, 1], {
                    extrapolateRight: 'clamp',
                  })
              : 0;

            // Subtle bright energy flash inside the strip when its letter lands
            const stripHitFlash =
              hasTriggered && localPopFrame < 14
                ? interpolate(localPopFrame, [0, 14], [0.24, 0], {
                    extrapolateRight: 'clamp',
                  })
                : 0;

            const isLastStrip = idx === letters.length - 1;

            return (
              <div
                key={`strip-${idx}-${char}`}
                style={{
                  position: 'relative',
                  flex: 1,
                  width: isVertical ? '100%' : undefined,
                  height: isVertical ? undefined : '100%',
                  overflow: 'hidden',
                  borderBottom:
                    isVertical && !isLastStrip
                      ? '2px solid rgba(255, 255, 255, 0.65)'
                      : 'none',
                  borderRight:
                    !isVertical && !isLastStrip
                      ? '2px solid rgba(255, 255, 255, 0.65)'
                      : 'none',
                }}
              >
                <KenBurnsFrame
                  slot={slot}
                  colorPreset={colorPreset}
                  mediaFit={mediaFit}
                  motion={motion}
                  durationInFrames={PHASE_2_START + 20}
                  intensity={0.82}
                />

                {/* Balanced contrast wash so bold white letters stay razor sharp */}
                <AbsoluteFill
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(8,10,16,0.22) 0%, rgba(8,10,16,0.32) 50%, rgba(8,10,16,0.26) 100%)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Brief warm specular pulse on letter impact */}
                {stripHitFlash > 0.01 && (
                  <AbsoluteFill
                    style={{
                      backgroundColor: '#fff7e6',
                      opacity: stripHitFlash,
                      mixBlendMode: 'screen',
                      pointerEvents: 'none',
                    }}
                  />
                )}

                {/* Subtle strip slot index marker */}
                <div
                  style={{
                    position: 'absolute',
                    top: isVertical ? 14 : 24,
                    left: isVertical ? 24 : 18,
                    fontFamily: font.accentFamily,
                    fontSize: isVertical ? 15 : 14,
                    fontWeight: 600,
                    letterSpacing: '0.2em',
                    color: 'rgba(255, 255, 255, 0.62)',
                    textShadow: '0 2px 10px rgba(0, 0, 0, 0.6)',
                    pointerEvents: 'none',
                  }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </div>

                {/* Bold Centered Uppercase Letter popping in & zooming out */}
                <AbsoluteFill
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <span
                    style={{
                      fontFamily: font.displayFamily,
                      fontSize: letterFontSize,
                      fontWeight: 900,
                      lineHeight: 0.9,
                      letterSpacing: '0.04em',
                      color: '#FFFFFF',
                      opacity: letterOpacity,
                      transform: `scale(${letterScale})`,
                      textShadow:
                        '0 12px 34px rgba(0, 0, 0, 0.62), 0 2px 8px rgba(0, 0, 0, 0.45)',
                    }}
                  >
                    {char}
                  </span>
                </AbsoluteFill>
              </div>
            );
          })}

          {/* Minimalist top location coordinate pill during Phase 1 */}
          {location.trim() && (
            <div
              style={{
                position: 'absolute',
                top: isVertical ? 36 : 28,
                right: isVertical ? 32 : 36,
                padding: '7px 16px',
                borderRadius: 9999,
                backgroundColor: 'rgba(10, 12, 18, 0.52)',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                backdropFilter: 'blur(8px)',
                fontFamily: font.accentFamily,
                fontSize: isVertical ? 17 : 15,
                fontWeight: 600,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: '#FEF3C7',
                pointerEvents: 'none',
              }}
            >
              {location}
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* Light leak transition bridging Phase 1 strips into Phase 2 full-bleed hero */}
      <LightLeakTransition
        intensity={transitionLeakIntensity}
        hue="warm-gold"
      />

      <FilmGrainOverlay opacity={0.075} vignette={0.38} warmVignette />
    </AbsoluteFill>
  );
};

export const stackedLettersTemplate: VideoTemplate = {
  id: 'stacked-letters',
  compositionId: 'StackedLetters',
  name: 'Stacked Letters Travel Reveal',
  category: 'travel',
  description:
    'Splits the screen into simultaneous Ken Burns travel strips—one per letter of your destination—with bold letters popping sequentially before zooming into a full-bleed hero reveal.',
  tags: ['Stacked Letters', 'Split Strips', 'Destination Reveal'],
  accentGradient:
    'linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 52%, #f59e0b 100%)',
  durationInFrames: 360,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultDestinationWord: 'LADAKH',
  defaultHookTitle: 'LADAKH',
  defaultLocation: 'HIMALAYAS · 34.15°N',
  defaultClosingLine: 'High passes, endless skies.',
  slots: DEFAULT_SLOTS,
  component: StackedLettersTemplate,
};
