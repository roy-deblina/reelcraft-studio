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
  FilmGrainOverlay,
  VignetteOverlay,
} from './shared/Effects';

const CROSSFADE = 28;

export const KineticQuoteBRoll: React.FC<TemplateRenderProps> = ({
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

  const slot0 = slots[0];
  const slot1 = slots[1] ?? slots[0];
  const half = Math.floor(durationInFrames / 2);

  // Build two-part kinetic quote: Part 1 from hookTitle / slot 0, Part 2 from slot 1 caption
  const firstQuote = (slot0?.caption?.trim() || hookTitle.trim() || 'Create the things you wish existed.').trim();
  const secondQuote = (slot1?.caption?.trim() || '').trim();
  const hasTwoParts = Boolean(secondQuote);

  const part1Duration = hasTwoParts ? half + 10 : durationInFrames;

  const watermarkOpacity = interpolate(frame, [14, 34], [0, 0.78], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#07080b' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Slow-motion B-roll clip 1 */}
      {slot0 && (
        <Sequence from={0} durationInFrames={half + CROSSFADE}>
          <SlowBRollClip
            slot={slot0}
            duration={half + CROSSFADE}
            fadeIn={false}
            fadeOut={true}
            colorPreset={colorPreset}
            mediaFit={mediaFit}
          />
        </Sequence>
      )}

      {/* Slow-motion B-roll clip 2 */}
      {slot1 && (
        <Sequence from={half} durationInFrames={durationInFrames - half}>
          <SlowBRollClip
            slot={slot1}
            duration={durationInFrames - half}
            fadeIn={true}
            fadeOut={false}
            colorPreset={colorPreset}
            mediaFit={mediaFit}
          />
        </Sequence>
      )}

      {/* Darkened aesthetic scrim for crisp word-by-word typography */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6, 7, 11, 0.62) 0%, rgba(6, 7, 11, 0.48) 50%, rgba(6, 7, 11, 0.74) 100%)',
        }}
      />
      <VignetteOverlay strength={0.55} />
      <FilmGrainOverlay opacity={0.08} />

      {/* Minimal Top Topic / Tag */}
      {location.trim() && (
        <div
          style={{
            position: 'absolute',
            top: isVertical ? 118 : 66,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: watermarkOpacity,
          }}
        >
          <div
            style={{
              padding: '7px 20px',
              borderRadius: 9999,
              border: '1px solid rgba(255, 255, 255, 0.2)',
              backgroundColor: 'rgba(10, 11, 15, 0.42)',
              fontFamily: font.accentFamily,
              fontSize: 18,
              letterSpacing: '0.26em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.8)',
            }}
          >
            {location}
          </div>
        </div>
      )}

      {/* Quote Part 1: Word-by-word kinetic animation */}
      <Sequence from={0} durationInFrames={part1Duration}>
        <WordByWordQuote
          text={firstQuote}
          hookEyebrow={hookTitle}
          duration={part1Duration}
          isVertical={isVertical}
          fps={fps}
          fontDisplay={font.displayFamily}
          fontAccent={font.accentFamily}
          isItalic={fontTheme === 'editorial-serif'}
        />
      </Sequence>

      {/* Quote Part 2 (second half) */}
      {hasTwoParts && (
        <Sequence from={half} durationInFrames={durationInFrames - half}>
          <WordByWordQuote
            text={secondQuote}
            hookEyebrow=""
            duration={durationInFrames - half}
            isVertical={isVertical}
            fps={fps}
            fontDisplay={font.displayFamily}
            fontAccent={font.accentFamily}
            isItalic={fontTheme === 'editorial-serif'}
          />
        </Sequence>
      )}

      {/* Subtle Bottom Watermark Handle */}
      {closingLine.trim() && (
        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? 120 : 68,
            left: 0,
            right: 0,
            textAlign: 'center',
            opacity: watermarkOpacity,
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: isVertical ? 22 : 20,
              letterSpacing: '0.16em',
              color: 'rgba(255, 255, 255, 0.65)',
            }}
          >
            {closingLine}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

interface SlowBRollClipProps {
  slot: TemplateRenderProps['slots'][number];
  duration: number;
  fadeIn: boolean;
  fadeOut: boolean;
  colorPreset: TemplateRenderProps['colorPreset'];
  mediaFit: TemplateRenderProps['mediaFit'];
}

const SlowBRollClip: React.FC<SlowBRollClipProps> = ({
  slot,
  duration,
  fadeIn,
  fadeOut,
  colorPreset,
  mediaFit,
}) => {
  const frame = useCurrentFrame();
  const inOpacity = fadeIn
    ? interpolate(frame, [0, CROSSFADE], [0, 1], { extrapolateRight: 'clamp' })
    : 1;
  const outOpacity = fadeOut
    ? interpolate(frame, [duration - CROSSFADE, duration], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  const scale = interpolate(frame, [0, duration], [1.03, 1.1]);

  return (
    <AbsoluteFill style={{ opacity: Math.min(inOpacity, outOpacity) }}>
      <MediaFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        scale={scale}
      />
    </AbsoluteFill>
  );
};

interface WordByWordQuoteProps {
  text: string;
  hookEyebrow: string;
  duration: number;
  isVertical: boolean;
  fps: number;
  fontDisplay: string;
  fontAccent: string;
  isItalic: boolean;
}

const WordByWordQuote: React.FC<WordByWordQuoteProps> = ({
  text,
  hookEyebrow,
  duration,
  isVertical,
  fps,
  fontDisplay,
  fontAccent,
  isItalic,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  const stagger = Math.max(4, Math.min(8, Math.floor(80 / Math.max(1, words.length))));

  const exitOpacity = interpolate(frame, [duration - 22, duration - 4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const showEyebrow =
    hookEyebrow.trim() &&
    hookEyebrow.trim().toLowerCase() !== text.trim().toLowerCase();

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '0 92px' : '0 220px',
        opacity: exitOpacity,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
        }}
      >
        {showEyebrow && (
          <div
            style={{
              fontFamily: fontAccent,
              fontSize: isVertical ? 22 : 20,
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: '#c4b5fd',
              opacity: interpolate(frame, [0, 14], [0, 0.9], {
                extrapolateRight: 'clamp',
              }),
            }}
          >
            {hookEyebrow}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            columnGap: isVertical ? 22 : 20,
            rowGap: isVertical ? 14 : 12,
            textAlign: 'center',
          }}
        >
          {words.map((word, idx) => {
            const wordStart = 8 + idx * stagger;
            const pop = spring({
              frame: Math.max(0, frame - wordStart),
              fps,
              config: { damping: 16, stiffness: 190, mass: 0.7 },
            });
            const visible = frame >= wordStart;
            const ty = interpolate(pop, [0, 1], [34, 0]);
            const isHighlight = idx === words.length - 1 || idx === 0;

            return (
              <span
                key={`${word}-${idx}`}
                style={{
                  display: 'inline-block',
                  fontFamily: fontDisplay,
                  fontSize: isVertical ? 76 : 72,
                  lineHeight: 1.14,
                  fontWeight: 700,
                  fontStyle: isItalic && isHighlight ? 'italic' : 'normal',
                  color: isHighlight ? '#FDE68A' : '#FFFFFF',
                  opacity: visible ? pop : 0,
                  transform: `translateY(${ty}px)`,
                  textShadow: '0 10px 34px rgba(0, 0, 0, 0.65)',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
