import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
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

const CROSSFADE = 24;
const CLOSING_CARD_FRAMES = 108;

export const ReflectiveStorytelling: React.FC<TemplateRenderProps> = ({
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
  const { durationInFrames } = useVideoConfig();
  const font = FONT_THEMES[fontTheme];
  const isVertical = aspectRatio === '9:16';

  const mediaTimelineBudget = Math.max(180, durationInFrames - CLOSING_CARD_FRAMES + CROSSFADE);
  const perSlot = Math.floor(
    (mediaTimelineBudget + CROSSFADE * Math.max(0, slots.length - 1)) /
      Math.max(1, slots.length),
  );

  const segments = slots.map((_, index) => ({
    index,
    start: index * (perSlot - CROSSFADE),
    duration: perSlot,
  }));

  const closingStart = Math.max(0, durationInFrames - CLOSING_CARD_FRAMES);

  const hookOpacity = interpolate(frame, [10, 34, 88, 114], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0908' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {segments.map(({ index, start, duration }) => {
        const slot = slots[index];
        return (
          <Sequence key={slot.id} from={start} durationInFrames={duration}>
            <ReflectiveSlide
              slot={slot}
              duration={duration}
              isFirst={index === 0}
              isVertical={isVertical}
              colorPreset={colorPreset}
              mediaFit={mediaFit}
              fontDisplay={font.displayFamily}
              fontBody={font.bodyFamily}
            />
          </Sequence>
        );
      })}

      {/* Poetic Closing Text Card */}
      <Sequence from={closingStart} durationInFrames={CLOSING_CARD_FRAMES}>
        <ClosingCard
          closingLine={closingLine}
          location={location}
          duration={CLOSING_CARD_FRAMES}
          isVertical={isVertical}
          fontDisplay={font.displayFamily}
          fontAccent={font.accentFamily}
        />
      </Sequence>

      <VignetteOverlay strength={0.62} warm />
      <FilmGrainOverlay opacity={0.07} />

      {/* Whisper Location Header */}
      {location.trim() && frame < closingStart + 12 && (
        <div
          style={{
            position: 'absolute',
            top: isVertical ? 104 : 62,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: interpolate(
              frame,
              [10, 32, closingStart - 16, closingStart + 8],
              [0, 0.78, 0.78, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            ),
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 20 : 18,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: '#f5e6d3',
            }}
          >
            {location}
          </span>
        </div>
      )}

      {/* Opening Hook Reflection */}
      {hookTitle.trim() && hookOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: isVertical ? 200 : 122,
            left: 92,
            right: 92,
            textAlign: 'center',
            opacity: hookOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 54 : 50,
              fontWeight: 500,
              color: '#fff6eb',
              letterSpacing: '0.02em',
              textShadow: '0 8px 34px rgba(0,0,0,0.65)',
            }}
          >
            {hookTitle}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

interface ReflectiveSlideProps {
  slot: TemplateRenderProps['slots'][number];
  duration: number;
  isFirst: boolean;
  isVertical: boolean;
  colorPreset: TemplateRenderProps['colorPreset'];
  mediaFit: TemplateRenderProps['mediaFit'];
  fontDisplay: string;
  fontBody: string;
}

const ReflectiveSlide: React.FC<ReflectiveSlideProps> = ({
  slot,
  duration,
  isFirst,
  isVertical,
  colorPreset,
  mediaFit,
  fontBody,
}) => {
  const frame = useCurrentFrame();

  const opacityIn = interpolate(frame, [0, isFirst ? 20 : CROSSFADE], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const opacityOut = interpolate(
    frame,
    [duration - CROSSFADE, duration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Slow meditative breathing scale
  const scale = interpolate(frame, [0, duration], [1.02, 1.09]);

  // Centered reflection line fade-in / fade-out
  const textOpacity = interpolate(
    frame,
    [20, 42, duration - 34, duration - 14],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const textLift = interpolate(frame, [20, 46], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ opacity: Math.min(opacityIn, opacityOut) }}>
      <MediaFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        scale={scale}
      />

      {/* Soft cinematic darkening wash so centered reflection glows */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at center, rgba(12, 9, 7, 0.42) 0%, rgba(12, 9, 7, 0.18) 55%, rgba(10, 8, 6, 0.52) 100%)',
        }}
      />

      {slot.caption.trim() && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: isVertical ? '0 104px' : '0 260px',
            opacity: textOpacity,
            transform: `translateY(${textLift}px)`,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              fontFamily: fontBody,
              fontSize: isVertical ? 54 : 50,
              lineHeight: 1.32,
              fontWeight: 500,
              color: '#FFF9F2',
              textShadow: '0 8px 36px rgba(0, 0, 0, 0.72)',
            }}
          >
            {slot.caption}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

interface ClosingCardProps {
  closingLine: string;
  location: string;
  duration: number;
  isVertical: boolean;
  fontDisplay: string;
  fontAccent: string;
}

const ClosingCard: React.FC<ClosingCardProps> = ({
  closingLine,
  location,
  duration,
  isVertical,
  fontDisplay,
  fontAccent,
}) => {
  const frame = useCurrentFrame();
  const bgOpacity = interpolate(frame, [0, 26], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const lineOpacity = interpolate(frame, [20, 48, duration - 12, duration], [0, 1, 1, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineWidth = interpolate(frame, [16, 56], [0, 110], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: bgOpacity,
        background:
          'radial-gradient(ellipse at 50% 45%, #1d1714 0%, #0b0908 75%)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '0 110px' : '0 260px',
      }}
    >
      <div
        style={{
          opacity: lineOpacity,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
        }}
      >
        <div
          style={{
            width: lineWidth,
            height: 1.5,
            backgroundColor: 'rgba(245, 210, 168, 0.65)',
          }}
        />
        <div
          style={{
            fontFamily: fontDisplay,
            fontSize: isVertical ? 58 : 54,
            lineHeight: 1.24,
            fontStyle: 'italic',
            color: '#FFF6EB',
          }}
        >
          {closingLine || 'Some moments stay with us forever.'}
        </div>
        {location.trim() && (
          <div
            style={{
              fontFamily: fontAccent,
              fontSize: 19,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: 'rgba(245, 210, 168, 0.62)',
            }}
          >
            — {location} —
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
