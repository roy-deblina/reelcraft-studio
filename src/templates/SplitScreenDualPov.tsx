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
import { BackgroundAudio, VignetteOverlay } from './shared/Effects';

export const SplitScreenDualPov: React.FC<TemplateRenderProps> = ({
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

  // Pair slots into dual-frame scenes (4 slots -> 2 paired scenes)
  const pairs: Array<{
    a: TemplateRenderProps['slots'][number];
    b: TemplateRenderProps['slots'][number];
    pairIndex: number;
  }> = [];

  for (let i = 0; i < slots.length; i += 2) {
    const a = slots[i];
    const b = slots[i + 1] ?? slots[i];
    pairs.push({ a, b, pairIndex: pairs.length });
  }

  const pairDuration = Math.floor(durationInFrames / Math.max(1, pairs.length));

  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const titleExit = interpolate(frame, [66, 86], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const closingOpacity = interpolate(
    frame,
    [durationInFrames - 60, durationInFrames - 36],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#090a0d' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {pairs.map((pair, idx) => {
        const start = idx * pairDuration;
        const duration =
          idx === pairs.length - 1 ? durationInFrames - start : pairDuration;
        return (
          <Sequence
            key={`${pair.a.id}-${pair.b.id}`}
            from={start}
            durationInFrames={duration}
          >
            <DualFrameScene
              slotA={pair.a}
              slotB={pair.b}
              pairIndex={pair.pairIndex}
              totalPairs={pairs.length}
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

      <VignetteOverlay strength={0.34} />

      {/* Top Location Pill */}
      {location.trim() && (
        <div
          style={{
            position: 'absolute',
            top: isVertical ? 54 : 36,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '8px 22px',
            borderRadius: 9999,
            backgroundColor: 'rgba(10, 11, 15, 0.78)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(12px)',
            fontFamily: font.accentFamily,
            fontSize: 18,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#f4f4f5',
            zIndex: 25,
          }}
        >
          {location}
        </div>
      )}

      {/* Center Split Hook Title Badge */}
      {hookTitle.trim() && titleExit > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            pointerEvents: 'none',
            opacity: titleSpring * titleExit,
            zIndex: 30,
          }}
        >
          <div
            style={{
              padding: isVertical ? '22px 46px' : '18px 42px',
              backgroundColor: 'rgba(10, 11, 15, 0.88)',
              border: '1.5px solid rgba(255, 255, 255, 0.26)',
              backdropFilter: 'blur(14px)',
              borderRadius: 12,
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.65)',
              transform: `scale(${interpolate(titleSpring, [0, 1], [0.9, 1])})`,
              maxWidth: '82%',
            }}
          >
            <div
              style={{
                fontFamily: font.displayFamily,
                fontSize: isVertical ? 52 : 48,
                fontWeight: 700,
                color: '#FFFFFF',
                textAlign: 'center',
                letterSpacing: '-0.01em',
              }}
            >
              {hookTitle}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Closing Tag */}
      {closingLine.trim() && closingOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? 52 : 34,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 26px',
            backgroundColor: 'rgba(9, 10, 13, 0.84)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            borderRadius: 9999,
            opacity: closingOpacity,
            zIndex: 30,
          }}
        >
          <span
            style={{
              fontFamily: font.displayFamily,
              fontSize: 24,
              color: '#ffffff',
              letterSpacing: '0.02em',
            }}
          >
            {closingLine}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

interface DualFrameSceneProps {
  slotA: TemplateRenderProps['slots'][number];
  slotB: TemplateRenderProps['slots'][number];
  pairIndex: number;
  totalPairs: number;
  duration: number;
  isVertical: boolean;
  colorPreset: TemplateRenderProps['colorPreset'];
  mediaFit: TemplateRenderProps['mediaFit'];
  fontDisplay: string;
  fontAccent: string;
}

const DualFrameScene: React.FC<DualFrameSceneProps> = ({
  slotA,
  slotB,
  pairIndex,
  totalPairs,
  duration,
  isVertical,
  colorPreset,
  mediaFit,
  fontDisplay,
  fontAccent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterA = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 135 },
  });
  const enterB = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 18, stiffness: 135 },
  });

  const fadeOut = interpolate(frame, [duration - 14, duration], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const zoomA = interpolate(frame, [0, duration], [1.02, 1.09]);
  const zoomB = interpolate(frame, [0, duration], [1.08, 1.02]);

  const offsetA = interpolate(enterA, [0, 1], [isVertical ? -60 : -80, 0]);
  const offsetB = interpolate(enterB, [0, 1], [isVertical ? 60 : 80, 0]);

  const gap = 14;
  const outerPad = 24;

  return (
    <AbsoluteFill
      style={{
        padding: outerPad,
        display: 'flex',
        flexDirection: isVertical ? 'column' : 'row',
        gap,
        opacity: fadeOut,
      }}
    >
      {/* Frame A */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          borderRadius: 14,
          overflow: 'hidden',
          border: '1.5px solid rgba(255, 255, 255, 0.24)',
          transform: isVertical
            ? `translateY(${offsetA}px)`
            : `translateX(${offsetA}px)`,
          opacity: enterA,
        }}
      >
        <MediaFrame
          slot={slotA}
          colorPreset={colorPreset}
          mediaFit={mediaFit}
          scale={zoomA}
        />
        <FrameCornerTag
          tag={`POV 0${pairIndex * 2 + 1}`}
          caption={slotA.caption}
          position="top-left"
          fontDisplay={fontDisplay}
          fontAccent={fontAccent}
        />
      </div>

      {/* Crisp Divider Indicator */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          padding: '6px 14px',
          borderRadius: 9999,
          backgroundColor: '#090a0d',
          border: '1px solid rgba(255, 255, 255, 0.28)',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 15,
          letterSpacing: '0.16em',
          color: 'rgba(255,255,255,0.8)',
          zIndex: 12,
        }}
      >
        {pairIndex + 1}/{totalPairs} · DUAL
      </div>

      {/* Frame B */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          borderRadius: 14,
          overflow: 'hidden',
          border: '1.5px solid rgba(255, 255, 255, 0.24)',
          transform: isVertical
            ? `translateY(${offsetB}px)`
            : `translateX(${offsetB}px)`,
          opacity: enterB,
        }}
      >
        <MediaFrame
          slot={slotB}
          colorPreset={colorPreset}
          mediaFit={mediaFit}
          scale={zoomB}
        />
        <FrameCornerTag
          tag={`POV 0${pairIndex * 2 + 2}`}
          caption={slotB.caption}
          position="bottom-right"
          fontDisplay={fontDisplay}
          fontAccent={fontAccent}
        />
      </div>
    </AbsoluteFill>
  );
};

interface FrameCornerTagProps {
  tag: string;
  caption: string;
  position: 'top-left' | 'bottom-right';
  fontDisplay: string;
  fontAccent: string;
}

const FrameCornerTag: React.FC<FrameCornerTagProps> = ({
  tag,
  caption,
  position,
  fontDisplay,
  fontAccent,
}) => {
  const isTop = position === 'top-left';
  return (
    <div
      style={{
        position: 'absolute',
        ...(isTop ? { bottom: 26, left: 26 } : { bottom: 26, right: 26 }),
        display: 'flex',
        flexDirection: 'column',
        alignItems: isTop ? 'flex-start' : 'flex-end',
        gap: 6,
      }}
    >
      <span
        style={{
          padding: '4px 10px',
          borderRadius: 4,
          backgroundColor: 'rgba(9, 10, 14, 0.72)',
          border: '1px solid rgba(255, 255, 255, 0.22)',
          fontFamily: fontAccent,
          fontSize: 15,
          letterSpacing: '0.16em',
          color: '#d4d4d8',
        }}
      >
        {tag}
      </span>
      {caption.trim() && (
        <span
          style={{
            padding: '6px 14px',
            borderRadius: 6,
            backgroundColor: 'rgba(9, 10, 14, 0.62)',
            backdropFilter: 'blur(8px)',
            fontFamily: fontDisplay,
            fontSize: 28,
            fontWeight: 600,
            color: '#FFFFFF',
          }}
        >
          {caption}
        </span>
      )}
    </div>
  );
};
