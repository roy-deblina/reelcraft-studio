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
import { BackgroundAudio, FilmGrainOverlay } from './shared/Effects';

export const EditorialMagazineReel: React.FC<TemplateRenderProps> = ({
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

  const perSlide = Math.floor(durationInFrames / Math.max(1, slots.length));
  const activeIndex = Math.min(
    slots.length - 1,
    Math.floor(frame / Math.max(1, perSlide)),
  );

  const mastheadSpring = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 120 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F5F1EA',
        color: '#151412',
        overflow: 'hidden',
      }}
    >
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Top Editorial Issue / Date Counter Bar */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 54 : 34,
          left: isVertical ? 56 : 64,
          right: isVertical ? 56 : 64,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(21, 20, 18, 0.16)',
          paddingBottom: 14,
          zIndex: 30,
        }}
      >
        <span
          style={{
            fontFamily: font.accentFamily,
            fontSize: isVertical ? 18 : 16,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            fontWeight: 600,
            color: '#3f3c37',
          }}
        >
          ISSUE NO. 04 · {location || 'AUTUMN EDITION'}
        </span>
        <span
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: isVertical ? 18 : 16,
            letterSpacing: '0.16em',
            color: '#57534e',
          }}
        >
          PLATE {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {String(slots.length).padStart(2, '0')}
        </span>
      </div>

      {/* Asymmetric Media Frame Container */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 235 : 152,
          left: isVertical ? 56 : 64,
          right: isVertical ? 116 : 440,
          bottom: isVertical ? 230 : 96,
          backgroundColor: '#151412',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(21, 20, 18, 0.16)',
        }}
      >
        {slots.map((slot, index) => {
          const start = index * perSlide;
          const duration =
            index === slots.length - 1 ? durationInFrames - start : perSlide;
          return (
            <Sequence key={slot.id} from={start} durationInFrames={duration}>
              <MagazinePlate
                slot={slot}
                duration={duration}
                colorPreset={colorPreset}
                mediaFit={mediaFit}
              />
            </Sequence>
          );
        })}
      </div>

      {/* Oversized Serif Headline Overlapping Top Edge of the Frame */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 132 : 78,
          left: isVertical ? 48 : 60,
          right: isVertical ? 48 : 120,
          zIndex: 25,
          pointerEvents: 'none',
          transform: `translateY(${(1 - mastheadSpring) * 24}px)`,
          opacity: mastheadSpring,
        }}
      >
        <div
          style={{
            fontFamily:
              fontTheme === 'modern-sans'
                ? font.displayFamily
                : '"Playfair Display", Georgia, serif',
            fontSize: isVertical ? 118 : 96,
            lineHeight: 0.9,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: '#151412',
            textShadow: '0 2px 18px rgba(245, 241, 234, 0.88)',
          }}
        >
          {hookTitle || 'THE QUIET EDIT'}
        </div>
      </div>

      {/* Right Vertical Margin Strip (Vertical) or Editorial Side Column (16:9) */}
      {isVertical ? (
        <div
          style={{
            position: 'absolute',
            right: 44,
            top: 320,
            bottom: 240,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            writingMode: 'vertical-rl',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 16,
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: '#78716c',
          }}
        >
          REELCRAFT EDITORIAL · VOL. 26
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            top: 230,
            right: 64,
            width: 330,
            bottom: 96,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderLeft: '1px solid rgba(21, 20, 18, 0.14)',
            paddingLeft: 32,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 15,
                letterSpacing: '0.2em',
                color: '#78716c',
                marginBottom: 16,
              }}
            >
              FEATURED NOTE
            </div>
            <div
              style={{
                fontFamily: font.bodyFamily,
                fontSize: 36,
                lineHeight: 1.24,
                fontStyle: 'italic',
                color: '#1c1917',
              }}
            >
              {slots[activeIndex]?.caption || ''}
            </div>
          </div>
          <div
            style={{
              fontFamily: font.accentFamily,
              fontSize: 18,
              color: '#57534e',
              borderTop: '1px solid rgba(21, 20, 18, 0.14)',
              paddingTop: 18,
            }}
          >
            {closingLine}
          </div>
        </div>
      )}

      {/* Bottom Asymmetric Editorial Footer (Vertical) */}
      {isVertical && (
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            bottom: 66,
            height: 136,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            borderTop: '1px solid rgba(21, 20, 18, 0.18)',
            paddingTop: 22,
          }}
        >
          <div style={{ maxWidth: '68%' }}>
            <div
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 15,
                letterSpacing: '0.2em',
                color: '#78716c',
                marginBottom: 8,
              }}
            >
              CAPTION 0{activeIndex + 1}
            </div>
            <div
              style={{
                fontFamily: font.bodyFamily,
                fontSize: 38,
                lineHeight: 1.15,
                fontStyle: 'italic',
                color: '#151412',
              }}
            >
              {slots[activeIndex]?.caption || ''}
            </div>
          </div>

          <div
            style={{
              textAlign: 'right',
              fontFamily: font.accentFamily,
              fontSize: 19,
              fontWeight: 600,
              color: '#44403c',
              maxWidth: '28%',
            }}
          >
            {closingLine}
          </div>
        </div>
      )}

      <FilmGrainOverlay opacity={0.05} />
    </AbsoluteFill>
  );
};

interface MagazinePlateProps {
  slot: TemplateRenderProps['slots'][number];
  duration: number;
  colorPreset: TemplateRenderProps['colorPreset'];
  mediaFit: TemplateRenderProps['mediaFit'];
}

const MagazinePlate: React.FC<MagazinePlateProps> = ({
  slot,
  duration,
  colorPreset,
  mediaFit,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideIn = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 145 },
  });
  const translateY = interpolate(slideIn, [0, 1], [60, 0]);
  const scale = interpolate(frame, [0, duration], [1.06, 1.0]);

  return (
    <AbsoluteFill
      style={{
        opacity: slideIn,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <MediaFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        scale={scale}
      />
    </AbsoluteFill>
  );
};
