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
  LightLeakOverlay,
  VignetteOverlay,
} from './shared/Effects';

export const BeatSyncMontage: React.FC<TemplateRenderProps> = ({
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

  const segments = slots.reduce<
    Array<{ start: number; duration: number; index: number }>
  >((acc, slot, index) => {
    const start =
      index === 0 ? 0 : acc[index - 1].start + acc[index - 1].duration;
    const duration =
      index === slots.length - 1
        ? Math.max(24, durationInFrames - start)
        : slot.durationInFrames;
    acc.push({ start, duration, index });
    return acc;
  }, []);

  // Bold hook title in the first 2 seconds (60 frames)
  const hookSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.7 },
  });
  const hookExit = interpolate(frame, [46, 60], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hookScale = interpolate(hookSpring, [0, 1], [1.45, 1]) * interpolate(hookExit, [0, 1], [1.14, 1]);

  // Final punchy closing tag on last 35 frames
  const closingOpacity = interpolate(
    frame,
    [durationInFrames - 40, durationInFrames - 28],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#06070a' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {segments.map(({ start, duration, index }) => {
        const slot = slots[index];
        return (
          <Sequence key={slot.id} from={start} durationInFrames={duration}>
            <BeatClip
              slot={slot}
              index={index}
              duration={duration}
              isVertical={isVertical}
              colorPreset={colorPreset}
              mediaFit={mediaFit}
              fontDisplay={font.displayFamily}
              fontAccent={font.accentFamily}
            />
          </Sequence>
        );
      })}

      <VignetteOverlay strength={0.48} />

      {/* Top Beat Indicator & Location Pill */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 68 : 48,
          left: isVertical ? 54 : 64,
          right: isVertical ? 54 : 64,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        {location.trim() ? (
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 9999,
              backgroundColor: 'rgba(10, 10, 14, 0.58)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(10px)',
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 20 : 18,
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#ffffff',
            }}
          >
            {location}
          </div>
        ) : (
          <div />
        )}

        {/* Rhythmic Beat Progress Segments */}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {segments.map((seg) => {
            const active = frame >= seg.start && frame < seg.start + seg.duration;
            const passed = frame >= seg.start + seg.duration;
            return (
              <div
                key={seg.index}
                style={{
                  width: active ? 28 : 12,
                  height: 5,
                  borderRadius: 9999,
                  backgroundColor: active
                    ? '#ffffff'
                    : passed
                      ? 'rgba(255,255,255,0.65)'
                      : 'rgba(255,255,255,0.22)',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* High-impact Hook Title (first 2 seconds) */}
      {hookTitle.trim() && frame <= 62 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: isVertical ? '0 76px' : '0 180px',
            opacity: hookExit,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              transform: `scale(${hookScale})`,
              textAlign: 'center',
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 104 : 98,
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: '-0.03em',
              textTransform: 'uppercase',
              color: '#FFFFFF',
              textShadow:
                '0 12px 44px rgba(0,0,0,0.65), 0 0 28px rgba(255,145,77,0.35)',
            }}
          >
            {hookTitle}
          </div>
        </AbsoluteFill>
      )}

      {/* Punchy Closing Callout */}
      {closingLine.trim() && closingOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? 148 : 88,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: closingOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '14px 32px',
              backgroundColor: '#FFFFFF',
              color: '#09090b',
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 34 : 30,
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              borderRadius: 6,
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
            }}
          >
            {closingLine}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

interface BeatClipProps {
  slot: TemplateRenderProps['slots'][number];
  index: number;
  duration: number;
  isVertical: boolean;
  colorPreset: TemplateRenderProps['colorPreset'];
  mediaFit: TemplateRenderProps['mediaFit'];
  fontDisplay: string;
  fontAccent: string;
}

const BeatClip: React.FC<BeatClipProps> = ({
  slot,
  index,
  duration,
  isVertical,
  colorPreset,
  mediaFit,
  fontDisplay,
  fontAccent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy punch-zoom on every beat cut
  const punch = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.55 },
  });

  const baseZoom = interpolate(punch, [0, 1], [1.22, 1.03]);
  const exitZoom = interpolate(frame, [duration - 7, duration], [1, 1.09], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = baseZoom * exitZoom;

  const kickRotate =
    interpolate(punch, [0, 1], [index % 2 === 0 ? -2.2 : 2.2, 0]);

  // Light-leak flash on beat entry and right before cut out
  const entryFlash = interpolate(frame, [0, 2, 11], [0.95, 0.72, 0], {
    extrapolateRight: 'clamp',
  });
  const exitFlash = interpolate(frame, [duration - 7, duration], [0, 0.65], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const leakHue = (['amber', 'rose', 'cyan'] as const)[index % 3];

  const captionSlide = interpolate(punch, [0, 1], [28, 0]);

  return (
    <AbsoluteFill>
      <MediaFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        scale={scale}
        rotate={kickRotate}
      />

      {/* Quick white exposure pop on cut */}
      {frame < 5 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#fff5e6',
            opacity: interpolate(frame, [0, 5], [0.35, 0]),
            mixBlendMode: 'screen',
          }}
        />
      )}

      <LightLeakOverlay
        intensity={Math.max(entryFlash, exitFlash)}
        hue={leakHue}
      />

      {/* Snappy lower-left kinetic beat caption */}
      {slot.caption.trim() && (
        <div
          style={{
            position: 'absolute',
            left: isVertical ? 54 : 68,
            bottom: isVertical ? 235 : 138,
            transform: `translateY(${captionSlide}px)`,
            opacity: interpolate(frame, [2, 8], [0, 1], {
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 22px',
              backgroundColor: 'rgba(9, 10, 14, 0.72)',
              borderLeft: '4px solid #fb923c',
              backdropFilter: 'blur(8px)',
            }}
          >
            <span
              style={{
                fontFamily: fontAccent,
                fontSize: 18,
                fontWeight: 700,
                color: '#fb923c',
              }}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <span
              style={{
                fontFamily: fontDisplay,
                fontSize: isVertical ? 34 : 30,
                fontWeight: 700,
                color: '#FFFFFF',
                letterSpacing: '0.02em',
              }}
            >
              {slot.caption}
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
