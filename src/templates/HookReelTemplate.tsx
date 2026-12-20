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
  LightLeakHue,
  TemplateRenderProps,
  VideoTemplate,
} from './types';
import { FONT_THEMES } from './styles';
import {
  AnimatedCaption,
  BackgroundAudio,
  FilmGrainOverlay,
  KenBurnsFrame,
  LightLeakTransition,
  computeSlotSegments,
} from '../components/video';
import type { SlotSegment } from '../components/video';

const HIGHLIGHT_MOTIONS: KenBurnsMotion[] = [
  'punch-zoom',
  'zoom-in',
  'pan-right',
  'drift',
];

const LEAK_HUES: LightLeakHue[] = [
  'warm-gold',
  'amber',
  'cyan',
  'rose',
  'warm-gold',
];

export const HookReelTemplate: React.FC<TemplateRenderProps> = ({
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

  const visibleSlots = slots.slice(0, 5);
  const hookDuration = Math.min(90, Math.floor(durationInFrames * 0.25));

  // Slot 1 holds the ~3s (90-frame) atmospheric statement hook; Slots 2–5 snap through highlight payoffs
  const segments: SlotSegment[] =
    visibleSlots.length > 1
      ? [
          {
            slot: visibleSlots[0],
            index: 0,
            start: 0,
            duration: hookDuration,
          },
          ...computeSlotSegments(visibleSlots.slice(1), durationInFrames, {
            startOffset: hookDuration,
          }).map((seg) => ({
            ...seg,
            index: seg.index + 1,
          })),
        ]
      : computeSlotSegments(visibleSlots, durationInFrames);

  const activeSeg =
    segments.find(
      (seg) => frame >= seg.start && frame < seg.start + seg.duration,
    ) ?? segments[segments.length - 1];
  const activeIndex = activeSeg ? activeSeg.index : 0;

  const storyProgress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#090a0e', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {segments.map((seg) => {
        const isHook = seg.index === 0;
        const isFinal = seg.index === segments.length - 1;
        const hue = LEAK_HUES[seg.index % LEAK_HUES.length];

        return (
          <Sequence
            key={seg.slot.id}
            from={seg.start}
            durationInFrames={seg.duration}
          >
            <HookStoryScene
              slot={seg.slot}
              segmentIndex={seg.index}
              durationInFrames={seg.duration}
              isHook={isHook}
              isFinal={isFinal}
              hookTitle={hookTitle}
              location={location}
              closingLine={closingLine}
              colorPreset={colorPreset}
              fontTheme={fontTheme}
              mediaFit={mediaFit}
              isVertical={isVertical}
              hue={hue}
              fps={fps}
            />
          </Sequence>
        );
      })}

      {/* Minimal Editorial Top Hairline Progress & Location Eyebrow */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 54 : 30,
          left: isVertical ? 54 : 84,
          right: isVertical ? 54 : 84,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          zIndex: 40,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            height: 3,
            borderRadius: 9999,
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${storyProgress * 100}%`,
              height: '100%',
              borderRadius: 9999,
              backgroundColor: '#FDE68A',
            }}
          />
        </div>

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
              fontSize: isVertical ? 16 : 14,
              fontWeight: 600,
              letterSpacing: '0.26em',
              textTransform: 'uppercase',
              color: 'rgba(255, 252, 245, 0.8)',
              textShadow: '0 2px 12px rgba(0, 0, 0, 0.65)',
            }}
          >
            {location.trim() || 'SLOW LIVING'}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            {visibleSlots.map((slot, idx) => (
              <div
                key={`pip-${slot.id}`}
                style={{
                  width: idx === activeIndex ? 22 : 6,
                  height: 6,
                  borderRadius: 9999,
                  backgroundColor:
                    idx === activeIndex
                      ? '#FDE68A'
                      : idx < activeIndex
                        ? 'rgba(255, 255, 255, 0.62)'
                        : 'rgba(255, 255, 255, 0.24)',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <FilmGrainOverlay opacity={0.07} vignette={0.42} />
    </AbsoluteFill>
  );
};

interface HookStorySceneProps {
  slot: VideoTemplate['slots'][number];
  segmentIndex: number;
  durationInFrames: number;
  isHook: boolean;
  isFinal: boolean;
  hookTitle: string;
  location: string;
  closingLine: string;
  colorPreset: TemplateRenderProps['colorPreset'];
  fontTheme: TemplateRenderProps['fontTheme'];
  mediaFit: TemplateRenderProps['mediaFit'];
  isVertical: boolean;
  hue: LightLeakHue;
  fps: number;
}

const HookStoryScene: React.FC<HookStorySceneProps> = ({
  slot,
  segmentIndex,
  durationInFrames,
  isHook,
  isFinal,
  hookTitle,
  location,
  closingLine,
  colorPreset,
  fontTheme,
  mediaFit,
  isVertical,
  hue,
  fps,
}) => {
  const localFrame = useCurrentFrame();
  const font = FONT_THEMES[fontTheme];

  const hookReveal = spring({
    frame: localFrame + 4,
    fps,
    config: { damping: 18, stiffness: 145, mass: 0.85 },
  });

  const closingReveal = spring({
    frame: Math.max(0, localFrame - Math.floor(durationInFrames * 0.42)),
    fps,
    config: { damping: 17, stiffness: 155, mass: 0.8 },
  });

  const motion: KenBurnsMotion = isHook
    ? 'drift'
    : HIGHLIGHT_MOTIONS[(segmentIndex - 1) % HIGHLIGHT_MOTIONS.length];

  return (
    <AbsoluteFill>
      <KenBurnsFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        motion={motion}
        durationInFrames={durationInFrames}
        intensity={isHook ? 0.78 : 1.02}
      />

      {/* Soft Cinematic Scrim (Centered atmosphere on Slot 1, subtle bottom gradient on Slots 2–5) */}
      <AbsoluteFill
        style={{
          background: isHook
            ? 'radial-gradient(ellipse at center, rgba(10, 12, 16, 0.46) 0%, rgba(8, 10, 14, 0.72) 100%)'
            : 'linear-gradient(180deg, rgba(8, 10, 14, 0.34) 0%, transparent 28%, transparent 56%, rgba(8, 10, 14, 0.84) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle Light Leak Accents on Highlight Cuts */}
      {!isHook && (
        <LightLeakTransition
          durationInFrames={durationInFrames}
          entryFrames={11}
          exitFrames={6}
          hue={hue}
          whiteFlash={segmentIndex === 1}
        />
      )}

      {/* Slot 1 (0–90f): Bold Centered Statement Hook */}
      {isHook && (
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isVertical ? '0 78px' : '0 220px',
            gap: 24,
            zIndex: 25,
          }}
        >
          <div
            style={{
              width: 44,
              height: 2,
              borderRadius: 9999,
              backgroundColor: 'rgba(253, 230, 138, 0.8)',
              opacity: hookReveal,
            }}
          />

          <div
            style={{
              transform: `translateY(${interpolate(hookReveal, [0, 1], [18, 0])}px)`,
              textAlign: 'center',
            }}
          >
            <AnimatedCaption
              text={hookTitle.trim() || slot.caption}
              eyebrow={location.trim() || undefined}
              fontTheme={fontTheme}
              variant="editorial"
              align="center"
              size={isVertical ? 72 : 62}
              color="#FFFDF8"
              accentColor="#FDE68A"
              delay={0}
              durationInFrames={durationInFrames}
            />
          </div>

          {slot.caption.trim() && hookTitle.trim() && (
            <div
              style={{
                fontFamily: font.bodyFamily,
                fontSize: isVertical ? 28 : 23,
                color: 'rgba(255, 252, 245, 0.76)',
                textAlign: 'center',
                letterSpacing: '0.02em',
                opacity: interpolate(localFrame, [10, 28, durationInFrames - 12, durationInFrames], [0, 1, 1, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                textShadow: '0 4px 18px rgba(0, 0, 0, 0.6)',
              }}
            >
              {slot.caption}
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* Slots 2–5: Crisp Highlight Shots Finishing the Sentence with Minimal Bottom Captions */}
      {!isHook && (
        <div
          style={{
            position: 'absolute',
            left: isVertical ? 64 : 120,
            right: isVertical ? 64 : 120,
            bottom: isVertical ? 148 : 84,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            zIndex: 25,
          }}
        >
          <AnimatedCaption
            text={slot.caption}
            eyebrow={`0${segmentIndex} · ${slot.label}`}
            fontTheme={fontTheme}
            variant="slide-up"
            align="center"
            size={isVertical ? 48 : 40}
            color="#FFFFFF"
            accentColor="#FDE68A"
            delay={2}
            durationInFrames={durationInFrames}
          />

          {/* Soft Closing Line Payoff on Final Shot */}
          {isFinal && closingLine.trim() && (
            <div
              style={{
                opacity: closingReveal,
                transform: `translateY(${interpolate(closingReveal, [0, 1], [14, 0])}px)`,
                padding: '10px 26px',
                borderRadius: 9999,
                backgroundColor: 'rgba(12, 14, 20, 0.66)',
                border: '1px solid rgba(253, 230, 138, 0.45)',
                backdropFilter: 'blur(10px)',
                fontFamily: font.accentFamily,
                fontSize: isVertical ? 21 : 17,
                fontWeight: 600,
                letterSpacing: '0.12em',
                color: '#FDE68A',
              }}
            >
              {closingLine}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const hookReelTemplate: VideoTemplate = {
  id: 'hook-reel',
  compositionId: 'HookReel',
  name: '"What I Mean When I Say..." Hook Reel',
  category: 'storytelling',
  description:
    'Opens with a bold centered statement hook over a slow atmospheric clip for 3 seconds, then snaps into four crisp highlight shots finishing the sentence with minimal bottom captions.',
  tags: ['Statement Hook', 'Storytelling', 'Minimal Captions'],
  accentGradient: 'linear-gradient(135deg, #1e293b 0%, #92400e 52%, #fde68a 100%)',
  durationInFrames: 420,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: 'What I mean when I say I need a reset...',
  defaultLocation: 'SLOW LIVING',
  defaultClosingLine: 'Save this for when you need peace.',
  slots: [
    {
      id: 'hkr-1',
      label: 'Opening Breath',
      acceptedType: 'both',
      durationInFrames: 90,
      caption: 'Not a vacation — just a quieter frequency.',
      transition: 'fade',
      placeholderScene: 'alpine-mist',
    },
    {
      id: 'hkr-2',
      label: 'First Light',
      acceptedType: 'both',
      durationInFrames: 82,
      caption: 'Unrushed coffee while the morning stays golden',
      transition: 'flash',
      placeholderScene: 'terracotta-morning',
    },
    {
      id: 'hkr-3',
      label: 'Quiet Trails',
      acceptedType: 'both',
      durationInFrames: 82,
      caption: 'Pine air and nowhere else to be',
      transition: 'zoom',
      placeholderScene: 'nordic-pine',
    },
    {
      id: 'hkr-4',
      label: 'Still Waters',
      acceptedType: 'both',
      durationInFrames: 82,
      caption: 'A horizon wide enough to quiet every thought',
      transition: 'fade',
      placeholderScene: 'himalayan-lake',
    },
    {
      id: 'hkr-5',
      label: 'Golden Dusk',
      acceptedType: 'both',
      durationInFrames: 84,
      caption: 'Watching the sun slip down with my phone on airplane mode',
      transition: 'fade',
      placeholderScene: 'amalfi-sunset',
    },
  ],
  component: HookReelTemplate,
};
