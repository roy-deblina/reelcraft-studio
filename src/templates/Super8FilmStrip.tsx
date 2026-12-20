import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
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
  KenBurnsMotion,
  LightLeakHue,
  MediaSlot,
  TemplateRenderProps,
  VideoTemplate,
} from './types';

const DEFAULT_SLOTS: MediaSlot[] = [
  {
    id: 's8-1',
    label: 'Reel Start',
    acceptedType: 'both',
    durationInFrames: 96,
    caption: 'Warm coastal breeze captured on fresh Super-8 stock',
    transition: 'flash',
    placeholderScene: 'coastal-film',
  },
  {
    id: 's8-2',
    label: 'Sunset Quay',
    acceptedType: 'both',
    durationInFrames: 96,
    caption: 'Amber reflections glowing across sunlit balconies',
    transition: 'flash',
    placeholderScene: 'amalfi-sunset',
  },
  {
    id: 's8-3',
    label: 'Morning Courtyard',
    acceptedType: 'both',
    durationInFrames: 96,
    caption: 'Slow coffee shadows stretching on terracotta stone',
    transition: 'cut',
    placeholderScene: 'terracotta-morning',
  },
  {
    id: 's8-4',
    label: 'Autumn Rail',
    acceptedType: 'both',
    durationInFrames: 96,
    caption: 'Golden valleys drifting past the carriage window',
    transition: 'flash',
    placeholderScene: 'autumn-train',
  },
  {
    id: 's8-5',
    label: 'Lantern Alley',
    acceptedType: 'both',
    durationInFrames: 96,
    caption: 'Dusk glowing softly along quiet cobbled turns',
    transition: 'flash',
    placeholderScene: 'kyoto-dusk',
  },
  {
    id: 's8-6',
    label: 'Final Exposure',
    acceptedType: 'both',
    durationInFrames: 100,
    caption: 'Last frames before the leader runs clear',
    transition: 'fade',
    placeholderScene: 'santorini-white',
  },
];

const FRAME_MARKERS = ['24A', '25A', '26A', '27A', '28A', '29A'];

const MOTIONS: KenBurnsMotion[] = [
  'drift',
  'zoom-in',
  'pan-right',
  'zoom-out',
  'pan-left',
  'drift',
];

const BURN_HUES: LightLeakHue[] = [
  'amber',
  'warm-gold',
  'amber',
  'rose',
  'warm-gold',
  'amber',
];

const MONO_FONT = '"JetBrains Mono", "Courier New", monospace';

export const Super8FilmStrip: React.FC<TemplateRenderProps> = ({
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

  const overlapFrames = 8;
  const segments = computeSlotSegments(activeSlots, durationInFrames, {
    startOffset: 0,
    overlapFrames,
  });

  // Compute cumulative vertical sprocket scroll stepping crisply on every reel cut
  const sprocketPitch = isVertical ? 148 : 112;
  let cutAdvanceScroll = 0;
  let activeSegIdx = 0;
  let cutSlipY = 0;

  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (frame >= seg.start) {
      activeSegIdx = i;
    }
    if (i > 0) {
      const cutProgress = interpolate(
        frame,
        [seg.start - 3, seg.start + 7],
        [0, 1],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        },
      );
      cutAdvanceScroll += cutProgress * sprocketPitch * 2.5;

      // Subtle vertical film-gate slip across splice cuts
      if (frame >= seg.start - 3 && frame <= seg.start + 7) {
        const slipPulse = Math.sin(cutProgress * Math.PI);
        cutSlipY += -slipPulse * (isVertical ? 26 : 18);
      }
    }
  }

  const totalSprocketScroll = (cutAdvanceScroll + frame * 1.15) % sprocketPitch;

  // Deterministic vintage analog Super-8 projector gate-weave jitter
  const weaveX =
    Math.sin(frame * 1.63) * 1.55 + Math.cos(frame * 3.17) * 0.8;
  const weaveY =
    Math.cos(frame * 2.21) * 1.65 + Math.sin(frame * 4.07) * 0.7;

  // Authentic Super-8 matte film rails and rounded optical gate aperture
  const railWidth = isVertical ? 118 : 158;
  const gateLeft = railWidth;
  const gateWidth = width - railWidth * 2;
  const gateHeight = isVertical
    ? Math.round(height * 0.62)
    : Math.round(height * 0.8);
  const gateTop = Math.round((height - gateHeight) / 2);
  const gateRadius = isVertical ? 38 : 30;
  const framelineGap = isVertical ? 26 : 22;

  const prevSlot = activeSlots[Math.max(0, activeSegIdx - 1)];
  const nextSlot =
    activeSlots[Math.min(activeSlots.length - 1, activeSegIdx + 1)];

  const activeMarker =
    FRAME_MARKERS[activeSegIdx % FRAME_MARKERS.length] ?? '24A';
  const prevMarker =
    FRAME_MARKERS[Math.max(0, activeSegIdx - 1) % FRAME_MARKERS.length] ?? '24A';
  const nextMarker =
    FRAME_MARKERS[
      Math.min(FRAME_MARKERS.length - 1, activeSegIdx + 1) % FRAME_MARKERS.length
    ] ?? '29A';

  // Running footage counter (FT + frames)
  const feetCount = Math.floor(frame / 18) + 12;
  const frameRemainder = frame % 18;
  const footageReadout = `FT ${String(feetCount).padStart(3, '0')}+${String(frameRemainder).padStart(2, '0')}`;

  // Opening title overlay immediately rich at Frame 0 inside the Super-8 gate
  const openerFadeOut = interpolate(frame, [62, 86], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Closing analog end-slate over final segment
  const closingStart = Math.max(0, durationInFrames - 74);
  const closingOpacity = interpolate(
    frame,
    [closingStart, closingStart + 20],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  const holeCount = Math.ceil(height / sprocketPitch) + 4;

  const renderSprocketRail = (side: 'left' | 'right') => (
    <div
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        [side]: 0,
        width: railWidth,
        backgroundColor: '#0c0a09',
        borderLeft:
          side === 'right' ? '1px solid rgba(255, 160, 82, 0.16)' : 'none',
        borderRight:
          side === 'left' ? '1px solid rgba(255, 160, 82, 0.16)' : 'none',
        overflow: 'hidden',
        zIndex: 20,
      }}
    >
      {/* Vertical scrolling sprocket perforations */}
      <div
        style={{
          position: 'absolute',
          top: -sprocketPitch * 2,
          left: 0,
          right: 0,
          transform: `translateY(${totalSprocketScroll}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: sprocketPitch - (isVertical ? 54 : 44),
        }}
      >
        {Array.from({ length: holeCount }).map((_, idx) => (
          <div
            key={`${side}-perf-${idx}`}
            style={{
              width: isVertical ? 44 : 52,
              height: isVertical ? 54 : 44,
              borderRadius: 10,
              background:
                'linear-gradient(155deg, rgba(255, 240, 214, 0.9) 0%, rgba(235, 206, 166, 0.72) 100%)',
              boxShadow:
                'inset 0 3px 8px rgba(0, 0, 0, 0.72), 0 0 12px rgba(255, 190, 120, 0.2)',
              border: '1.5px solid rgba(45, 32, 24, 0.85)',
            }}
          />
        ))}
      </div>

      {/* Glowing Amber/Orange Edge Frame Markers (24A -> 29A) along rail margins */}
      {side === 'left' ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: isVertical ? '160px 0' : '90px 0',
            pointerEvents: 'none',
          }}
        >
          {[prevMarker, activeMarker, nextMarker].map((marker, mIdx) => {
            const isCenter = mIdx === 1;
            return (
              <div
                key={`left-marker-${mIdx}-${marker}`}
                style={{
                  padding: '5px 8px',
                  borderRadius: 4,
                  backgroundColor: isCenter
                    ? 'rgba(12, 8, 5, 0.86)'
                    : 'rgba(12, 8, 5, 0.65)',
                  border: isCenter
                    ? '1px solid rgba(251, 146, 60, 0.6)'
                    : '1px solid rgba(251, 146, 60, 0.22)',
                  fontFamily: MONO_FONT,
                  fontSize: isVertical ? 20 : 19,
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  color: isCenter ? '#FB923C' : 'rgba(251, 146, 60, 0.56)',
                  textShadow: isCenter
                    ? '0 0 14px rgba(251, 146, 60, 0.95), 0 0 28px rgba(234, 88, 12, 0.65)'
                    : '0 0 8px rgba(251, 146, 60, 0.4)',
                }}
              >
                {marker}
              </div>
            );
          })}
        </div>
      ) : (
        /* Right rail: glowing vertical orange Kodak stock & frame marker readout */
        <div
          style={{
            position: 'absolute',
            top: '50%',
            right: 12,
            transform: 'translateY(-50%) rotate(90deg)',
            transformOrigin: 'center center',
            whiteSpace: 'nowrap',
            fontFamily: MONO_FONT,
            fontSize: isVertical ? 14 : 15,
            fontWeight: 700,
            letterSpacing: '0.24em',
            color: 'rgba(255, 138, 56, 0.9)',
            textShadow: '0 0 12px rgba(255, 110, 30, 0.72)',
            pointerEvents: 'none',
          }}
        >
          {`KODAK 7219  ▸  ${activeMarker}  ▸  ${location.toUpperCase()}  ▸  SUPER 8`}
        </div>
      )}
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#0b0908', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Film strip body with authentic vintage gate-weave jitter & cut-advance slip */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${weaveX}px, ${weaveY + cutSlipY}px, 0)`,
        }}
      >
        {/* Upper adjacent film strip frame peek in 9:16 */}
        {isVertical && (
          <div
            style={{
              position: 'absolute',
              left: gateLeft,
              top: gateTop - gateHeight - framelineGap,
              width: gateWidth,
              height: gateHeight,
              borderRadius: gateRadius,
              overflow: 'hidden',
              opacity: 0.44,
              filter: 'brightness(0.75) sepia(0.18) blur(1px)',
              boxShadow: 'inset 0 0 24px rgba(0,0,0,0.85)',
            }}
          >
            <KenBurnsFrame
              slot={prevSlot}
              colorPreset={colorPreset}
              mediaFit={mediaFit}
              motion="static"
              borderRadius={gateRadius}
            />
          </div>
        )}

        {/* Lower adjacent film strip frame peek in 9:16 */}
        {isVertical && (
          <div
            style={{
              position: 'absolute',
              left: gateLeft,
              top: gateTop + gateHeight + framelineGap,
              width: gateWidth,
              height: gateHeight,
              borderRadius: gateRadius,
              overflow: 'hidden',
              opacity: 0.44,
              filter: 'brightness(0.75) sepia(0.18) blur(1px)',
              boxShadow: 'inset 0 0 24px rgba(0,0,0,0.85)',
            }}
          >
            <KenBurnsFrame
              slot={nextSlot}
              colorPreset={colorPreset}
              mediaFit={mediaFit}
              motion="static"
              borderRadius={gateRadius}
            />
          </div>
        )}

        {/* Primary Super-8 Rounded Gate Aperture */}
        <div
          style={{
            position: 'absolute',
            left: gateLeft,
            top: gateTop,
            width: gateWidth,
            height: gateHeight,
            borderRadius: gateRadius,
            overflow: 'hidden',
            backgroundColor: '#120f0d',
            boxShadow:
              '0 0 0 3px rgba(255, 224, 185, 0.08), inset 0 0 42px rgba(0, 0, 0, 0.72)',
          }}
        >
          {/* Sequenced Super-8 clips with warm analog grading & amber reel burn flashes */}
          {segments.map((seg, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === segments.length - 1;
            const motion = MOTIONS[idx % MOTIONS.length];
            const burnHue = BURN_HUES[idx % BURN_HUES.length];
            const marker = FRAME_MARKERS[idx % FRAME_MARKERS.length] ?? '24A';

            return (
              <Sequence
                key={seg.slot.id}
                from={seg.start}
                durationInFrames={seg.duration}
              >
                <Super8GateClip
                  slot={seg.slot}
                  frameMarker={marker}
                  durationInFrames={seg.duration}
                  isFirst={isFirst}
                  isLast={isLast}
                  isVertical={isVertical}
                  overlapFrames={overlapFrames}
                  colorPreset={colorPreset}
                  fontTheme={fontTheme}
                  mediaFit={mediaFit}
                  motion={motion}
                  burnHue={burnHue}
                />
              </Sequence>
            );
          })}

          {/* Warm analog emulsion grading wash */}
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(155deg, rgba(255, 186, 110, 0.14) 0%, rgba(217, 119, 6, 0.08) 52%, rgba(45, 20, 8, 0.18) 100%)',
              mixBlendMode: 'soft-light',
              pointerEvents: 'none',
            }}
          />

          {/* Opening Vintage Title directly visible at Frame 0 inside the Super-8 gate */}
          {openerFadeOut > 0.01 && (
            <AbsoluteFill
              style={{
                opacity: openerFadeOut,
                justifyContent: 'center',
                alignItems: 'center',
                padding: isVertical ? '48px 36px' : '44px 72px',
                background:
                  'radial-gradient(ellipse at center, rgba(16, 11, 8, 0.44) 0%, rgba(16, 11, 8, 0.16) 72%)',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  textAlign: 'center',
                }}
              >
                <span
                  style={{
                    fontFamily: MONO_FONT,
                    fontSize: isVertical ? 18 : 19,
                    fontWeight: 700,
                    letterSpacing: '0.32em',
                    textTransform: 'uppercase',
                    color: '#FB923C',
                    textShadow: '0 0 14px rgba(251, 146, 60, 0.78)',
                  }}
                >
                  {location} · {activeMarker}
                </span>
                <div
                  style={{
                    fontFamily: font.displayFamily,
                    fontSize: isVertical ? 64 : 68,
                    fontWeight: 700,
                    lineHeight: 1.06,
                    letterSpacing: '0.02em',
                    color: '#FFF7ED',
                    textShadow: '0 10px 32px rgba(0, 0, 0, 0.72)',
                  }}
                >
                  {hookTitle}
                </div>
                <div
                  style={{
                    width: 68,
                    height: 2,
                    backgroundColor: 'rgba(251, 146, 60, 0.88)',
                    marginTop: 4,
                  }}
                />
              </div>
            </AbsoluteFill>
          )}

          {/* Closing analog end-slate over the final clip */}
          {frame >= closingStart && closingLine.trim() && (
            <AbsoluteFill
              style={{
                opacity: closingOpacity,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 48,
                background:
                  'radial-gradient(ellipse at center, rgba(16, 10, 6, 0.56) 0%, rgba(16, 10, 6, 0.2) 80%)',
                pointerEvents: 'none',
              }}
            >
              <AnimatedCaption
                eyebrow={`FIN · FRAME ${activeMarker} · ${footageReadout}`}
                text={closingLine}
                fontTheme={fontTheme}
                variant="editorial"
                align="center"
                size={isVertical ? 50 : 52}
                color="#FFF7ED"
                accentColor="#FB923C"
                delay={closingStart}
              />
            </AbsoluteFill>
          )}

          {/* Classic glowing amber/orange quartz date-back & frame marker HUD */}
          <div
            style={{
              position: 'absolute',
              top: 24,
              left: 26,
              right: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontFamily: MONO_FONT,
                fontSize: isVertical ? 16 : 17,
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: '#FB923C',
                textShadow: '0 0 12px rgba(251, 146, 60, 0.85)',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 9999,
                  backgroundColor:
                    frame % 24 < 16 ? '#FB923C' : 'rgba(251, 146, 60, 0.25)',
                  boxShadow: '0 0 8px rgba(251, 146, 60, 0.9)',
                }}
              />
              <span>REC · {activeMarker}</span>
            </div>

            <span
              style={{
                fontFamily: MONO_FONT,
                fontSize: isVertical ? 16 : 17,
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: 'rgba(255, 146, 72, 0.92)',
                textShadow: '0 0 10px rgba(255, 120, 40, 0.78)',
              }}
            >
              &apos;26 07 {String(14 + activeSegIdx).padStart(2, '0')}
            </span>
          </div>

          {/* Inner rounded optical gate vignette mask */}
          <AbsoluteFill
            style={{
              borderRadius: gateRadius,
              boxShadow: 'inset 0 0 54px rgba(10, 6, 4, 0.65)',
              border: '2px solid rgba(0, 0, 0, 0.72)',
              pointerEvents: 'none',
            }}
          />
        </div>
      </AbsoluteFill>

      {/* Top & bottom frameline glowing amber edge-code bars */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 46 : 22,
          left: railWidth + 16,
          right: railWidth + 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 25,
        }}
      >
        <span
          style={{
            fontFamily: MONO_FONT,
            fontSize: isVertical ? 16 : 15,
            fontWeight: 700,
            letterSpacing: '0.24em',
            color: 'rgba(255, 146, 60, 0.95)',
            textShadow: '0 0 12px rgba(255, 110, 30, 0.72)',
          }}
        >
          {location.toUpperCase()}
        </span>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontFamily: MONO_FONT,
            fontSize: isVertical ? 15 : 14,
            fontWeight: 700,
            letterSpacing: '0.16em',
          }}
        >
          {FRAME_MARKERS.map((marker, idx) => {
            const isActive = idx === activeSegIdx;
            return (
              <span
                key={`top-marker-${marker}`}
                style={{
                  color: isActive ? '#FB923C' : 'rgba(255, 214, 170, 0.34)',
                  textShadow: isActive
                    ? '0 0 12px rgba(251, 146, 60, 0.9)'
                    : 'none',
                }}
              >
                {marker}
              </span>
            );
          })}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: isVertical ? 44 : 20,
          left: railWidth + 16,
          right: railWidth + 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 25,
        }}
      >
        <span
          style={{
            fontFamily: MONO_FONT,
            fontSize: isVertical ? 15 : 14,
            fontWeight: 700,
            letterSpacing: '0.24em',
            color: 'rgba(255, 146, 60, 0.9)',
            textShadow: '0 0 10px rgba(255, 110, 30, 0.65)',
          }}
        >
          ▸ {activeMarker} · {footageReadout}
        </span>
        <span
          style={{
            fontFamily: MONO_FONT,
            fontSize: isVertical ? 15 : 14,
            fontWeight: 600,
            letterSpacing: '0.22em',
            color: 'rgba(255, 226, 190, 0.76)',
          }}
        >
          KODAK VISION3 50D
        </span>
      </div>

      {/* Left & Right Matte Black Sprocket Rails */}
      {renderSprocketRail('left')}
      {renderSprocketRail('right')}

      {/* Authentic analog Super-8 grain, vertical emulsion scratches, projector flicker, and warm vignette */}
      <FilmGrainOverlay
        opacity={0.14}
        scratches
        flicker
        vignette={0.54}
        warmVignette
      />
    </AbsoluteFill>
  );
};

interface Super8GateClipProps {
  slot: MediaSlot;
  frameMarker: string;
  durationInFrames: number;
  isFirst: boolean;
  isLast: boolean;
  isVertical: boolean;
  overlapFrames: number;
  colorPreset: TemplateRenderProps['colorPreset'];
  fontTheme: TemplateRenderProps['fontTheme'];
  mediaFit: TemplateRenderProps['mediaFit'];
  motion: KenBurnsMotion;
  burnHue: LightLeakHue;
}

const Super8GateClip: React.FC<Super8GateClipProps> = ({
  slot,
  frameMarker,
  durationInFrames,
  isFirst,
  isLast,
  isVertical,
  overlapFrames,
  colorPreset,
  fontTheme,
  mediaFit,
  motion,
  burnHue,
}) => {
  const frame = useCurrentFrame();

  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [0, overlapFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const captionDuration = isLast
    ? Math.max(20, durationInFrames - 66)
    : durationInFrames - 8;

  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn,
        filter: 'contrast(1.06) sepia(0.14) saturate(1.1)',
      }}
    >
      <KenBurnsFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        motion={motion}
        durationInFrames={durationInFrames}
        intensity={0.95}
      />

      {/* Warm lower cinema scrim for caption readability */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(16,10,6,0.22) 0%, transparent 25%, transparent 64%, rgba(16,10,6,0.72) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Per-clip Super-8 caption (clips 2..6 so clip 1 showcases the title cleanly) */}
      {!isFirst && (
        <div
          style={{
            position: 'absolute',
            left: isVertical ? 32 : 44,
            right: isVertical ? 32 : 44,
            bottom: isVertical ? 38 : 34,
            pointerEvents: 'none',
          }}
        >
          <AnimatedCaption
            eyebrow={`FRAME ${frameMarker} · ${slot.label}`}
            text={slot.caption}
            fontTheme={fontTheme}
            variant="slide-up"
            align="left"
            size={isVertical ? 38 : 34}
            color="#FFF7ED"
            accentColor="#FB923C"
            delay={6}
            durationInFrames={captionDuration}
          />
        </div>
      )}

      {/* Analog orange/amber reel burn flashes between Super-8 clips */}
      <LightLeakTransition
        durationInFrames={durationInFrames}
        entryFrames={isFirst ? 0 : 14}
        exitFrames={isLast ? 0 : 12}
        hue={burnHue}
        whiteFlash={!isFirst}
      />
    </AbsoluteFill>
  );
};

export const super8FilmStripTemplate: VideoTemplate = {
  id: 'super-8-film-strip',
  compositionId: 'Super8FilmStrip',
  name: 'Super-8 Analog Film Strip',
  category: 'travel',
  description:
    'Authentic Super-8 analog film strip with scrolling sprocket perforations, subtle gate-weave jitter, glowing amber edge frame markers (24A–29A), warm film grading, scratches, flicker, and reel burn flashes.',
  tags: ['Super-8', 'Analog Film', 'Reel Burns'],
  accentGradient:
    'linear-gradient(135deg, #9a3412 0%, #ea580c 50%, #f59e0b 100%)',
  durationInFrames: 540,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: 'SUMMER ON 8MM',
  defaultLocation: 'REEL 08 · PORTO',
  defaultClosingLine: 'Developed in memory.',
  slots: DEFAULT_SLOTS,
  component: Super8FilmStrip,
};
