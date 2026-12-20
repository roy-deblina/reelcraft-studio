import React from 'react';
import {
  AbsoluteFill,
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

const CARD_ANGLES = [-5.2, 4.4, -3.6, 5.6, -2.4, 3.8];
const CARD_OFFSETS_X = [-18, 22, -14, 16, -6, 12];
const CARD_OFFSETS_Y = [-14, 18, -8, 12, 0, -10];

export const PolaroidMemoryStack: React.FC<TemplateRenderProps> = ({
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

  // Calculate entry frame for each stacked Polaroid
  const interval = Math.floor(durationInFrames / Math.max(1, slots.length));
  const activeIndex = Math.min(
    slots.length - 1,
    Math.floor(frame / Math.max(1, interval)),
  );
  const backdropSlot = slots[activeIndex] ?? slots[0];

  const cardWidth = isVertical ? 760 : 620;
  const photoHeight = isVertical ? 790 : 540;
  const chinHeight = isVertical ? 175 : 135;

  const titleOpacity = interpolate(frame, [0, 16, 78, 100], [0, 1, 1, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const closingOpacity = interpolate(
    frame,
    [durationInFrames - 64, durationInFrames - 40],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#131110', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Soft heavily blurred ambient backdrop from current slot */}
      <AbsoluteFill
        style={{
          filter: 'blur(42px) brightness(0.45) saturate(1.15)',
          transform: 'scale(1.18)',
        }}
      >
        {backdropSlot && (
          <MediaFrame
            slot={backdropSlot}
            colorPreset={colorPreset}
            mediaFit="cover"
          />
        )}
      </AbsoluteFill>

      <VignetteOverlay strength={0.58} warm />

      {/* Top Title & Location Stamp */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 96 : 42,
          left: 64,
          right: 64,
          textAlign: 'center',
          opacity: titleOpacity,
          zIndex: 40,
        }}
      >
        {location.trim() && (
          <div
            style={{
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 20 : 17,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'rgba(255, 240, 224, 0.72)',
              marginBottom: 8,
            }}
          >
            {location}
          </div>
        )}
        {hookTitle.trim() && (
          <div
            style={{
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 58 : 46,
              fontWeight: 600,
              color: '#FFF9F0',
              textShadow: '0 6px 28px rgba(0,0,0,0.45)',
            }}
          >
            {hookTitle}
          </div>
        )}
      </div>

      {/* Physical Polaroid Stack */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: isVertical ? 80 : 54,
        }}
      >
        {slots.map((slot, index) => {
          const entryFrame = index * interval;
          if (frame < entryFrame) {
            return null;
          }

          const localFrame = frame - entryFrame;
          const enter = spring({
            frame: localFrame,
            fps,
            config: { damping: 16, stiffness: 115, mass: 0.9 },
          });

          const targetAngle = CARD_ANGLES[index % CARD_ANGLES.length];
          const fromSide = index % 2 === 0 ? -920 : 920;
          const offsetX = CARD_OFFSETS_X[index % CARD_OFFSETS_X.length];
          const offsetY = CARD_OFFSETS_Y[index % CARD_OFFSETS_Y.length];

          const tx = interpolate(enter, [0, 1], [fromSide, offsetX]);
          const ty = interpolate(enter, [0, 1], [340, offsetY]);
          const rot = interpolate(
            enter,
            [0, 1],
            [targetAngle * 3.2, targetAngle],
          );
          const cardScale = interpolate(enter, [0, 1], [1.14, 1]);

          // Cards buried underneath dim very slightly for physical stack depth
          const depthBehind = Math.max(0, activeIndex - index);
          const brightness = Math.max(0.76, 1 - depthBehind * 0.08);

          return (
            <div
              key={slot.id}
              style={{
                position: 'absolute',
                width: cardWidth,
                padding: '26px 26px 0 26px',
                backgroundColor: '#FAF7F2',
                borderRadius: 4,
                boxShadow:
                  '0 32px 72px rgba(0, 0, 0, 0.56), 0 4px 12px rgba(0, 0, 0, 0.35)',
                transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${cardScale})`,
                filter: `brightness(${brightness})`,
                zIndex: index + 1,
              }}
            >
              {/* Translucent masking tape strip on top edge */}
              <div
                style={{
                  position: 'absolute',
                  top: -18,
                  left: '50%',
                  width: 148,
                  height: 36,
                  transform: `translateX(-50%) rotate(${index % 2 === 0 ? -2.5 : 2.5}deg)`,
                  backgroundColor: 'rgba(245, 232, 206, 0.48)',
                  borderLeft: '1px dashed rgba(255,255,255,0.28)',
                  borderRight: '1px dashed rgba(255,255,255,0.28)',
                  backdropFilter: 'blur(2px)',
                }}
              />

              {/* Photo Aperture */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: photoHeight,
                  overflow: 'hidden',
                  backgroundColor: '#1a1817',
                  boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.12)',
                }}
              >
                <MediaFrame
                  slot={slot}
                  colorPreset={colorPreset}
                  mediaFit={mediaFit}
                  scale={interpolate(localFrame, [0, interval + 30], [1.01, 1.08], {
                    extrapolateRight: 'clamp',
                  })}
                />
              </div>

              {/* Handwritten Polaroid Chin Label */}
              <div
                style={{
                  height: chinHeight,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: '0 16px',
                }}
              >
                <div
                  style={{
                    fontFamily:
                      fontTheme === 'modern-sans'
                        ? font.displayFamily
                        : '"Caveat", "Playfair Display", cursive',
                    fontSize: isVertical ? 46 : 38,
                    fontWeight: 600,
                    color: '#25211e',
                    textAlign: 'center',
                    lineHeight: 1.05,
                  }}
                >
                  {slot.caption || `Memory #${index + 1}`}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 16,
                    letterSpacing: '0.18em',
                    color: '#8a8178',
                  }}
                >
                  ROLL 0{index + 1} · {String(index + 1).padStart(2, '0')}/
                  {String(slots.length).padStart(2, '0')}
                </div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Bottom Closing Caption */}
      {closingLine.trim() && closingOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? 112 : 34,
            left: 60,
            right: 60,
            textAlign: 'center',
            opacity: closingOpacity,
            zIndex: 50,
          }}
        >
          <span
            style={{
              fontFamily: font.bodyFamily,
              fontSize: isVertical ? 34 : 28,
              color: '#FFF4E6',
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.7)',
            }}
          >
            {closingLine}
          </span>
        </div>
      )}

      <FilmGrainOverlay opacity={0.08} />
    </AbsoluteFill>
  );
};
