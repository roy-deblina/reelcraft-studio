import React, { useState } from 'react';
import { AbsoluteFill, Img, Video, interpolate, useCurrentFrame } from 'remotion';
import type { ColorPreset, MediaSlot } from '../../templates/types';
import { COLOR_PRESETS, getPlaceholderPalette } from '../../templates/styles';

export interface PlaceholderArtworkProps {
  sceneKey: string;
  subtle?: boolean;
}

export const PlaceholderArtwork: React.FC<PlaceholderArtworkProps> = ({
  sceneKey,
  subtle = false,
}) => {
  const frame = useCurrentFrame();
  const palette = getPlaceholderPalette(sceneKey);
  const [imgFailed, setImgFailed] = useState(false);

  const driftX = interpolate(frame, [0, 240], [-14, 14], {
    extrapolateRight: 'clamp',
  });
  const glowPulse = 0.88 + Math.sin(frame / 28) * 0.12;

  return (
    <AbsoluteFill
      style={{
        background: palette.sky,
        overflow: 'hidden',
      }}
    >
      {/* Offline-safe atmospheric CSS + SVG scenic fallback underneath */}
      <div
        style={{
          position: 'absolute',
          inset: '-15%',
          background: palette.glow,
          backgroundPosition: palette.glowPosition,
          opacity: glowPulse,
          transform: `translateX(${driftX * 0.6}px)`,
        }}
      />

      <svg
        viewBox="0 0 1200 1200"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: subtle ? 0.55 : 0.9,
        }}
      >
        {palette.style === 'mountain' && (
          <>
            <path
              d="M0 780 L210 560 L410 690 L660 480 L910 660 L1080 540 L1200 620 L1200 1200 L0 1200 Z"
              fill={palette.horizonFar}
              opacity="0.72"
            />
            <path
              d="M0 890 L180 760 L430 850 L740 670 L1010 810 L1200 740 L1200 1200 L0 1200 Z"
              fill={palette.horizonNear}
            />
          </>
        )}
        {palette.style === 'coastal' && (
          <>
            <path
              d="M0 740 Q320 670 620 755 T1200 725 L1200 1200 L0 1200 Z"
              fill={palette.horizonFar}
              opacity="0.65"
            />
            <path
              d="M0 910 Q380 865 760 925 T1200 895 L1200 1200 L0 1200 Z"
              fill={palette.horizonNear}
            />
          </>
        )}
        {palette.style === 'desert' && (
          <>
            <path
              d="M0 760 C260 660 520 820 820 710 C1000 650 1120 700 1200 735 L1200 1200 L0 1200 Z"
              fill={palette.horizonFar}
              opacity="0.78"
            />
            <path
              d="M0 900 C300 810 620 960 980 845 C1090 810 1160 830 1200 850 L1200 1200 L0 1200 Z"
              fill={palette.horizonNear}
            />
          </>
        )}
        {palette.style === 'city' && (
          <>
            <path
              d="M0 860 H110 V640 H190 V770 H270 V540 H365 V760 H455 V610 H560 V810 H650 V500 H755 V730 H860 V590 H960 V790 H1070 V650 H1200 V1200 H0 Z"
              fill={palette.horizonFar}
              opacity="0.82"
            />
            <path
              d="M0 940 H140 V800 H240 V880 H380 V750 H495 V910 H660 V770 H800 V890 H945 V795 H1080 V920 H1200 V1200 H0 Z"
              fill={palette.horizonNear}
            />
          </>
        )}
        {palette.style === 'forest' && (
          <>
            <path
              d="M0 780 Q280 710 560 770 T1200 735 L1200 1200 L0 1200 Z"
              fill={palette.horizonFar}
              opacity="0.72"
            />
            <path
              d="M0 920 L95 790 L165 890 L250 755 L340 880 L435 740 L520 875 L640 760 L740 885 L850 745 L945 870 L1055 765 L1200 890 L1200 1200 L0 1200 Z"
              fill={palette.horizonNear}
            />
          </>
        )}
        {palette.style === 'minimal' && (
          <path
            d="M0 870 Q600 810 1200 870 L1200 1200 L0 1200 Z"
            fill={palette.horizonNear}
            opacity="0.85"
          />
        )}
      </svg>

      {/* High-resolution curated travel/lifestyle photography with graceful offline fallback */}
      {!imgFailed && palette.imageUrl && (
        <img
          src={palette.imageUrl}
          alt={palette.name}
          crossOrigin="anonymous"
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      )}

      {/* Subtle cinematic tonal finish */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(125deg, rgba(255,255,255,0.06) 0%, transparent 40%, rgba(0,0,0,0.22) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

export interface BlurredBackdropProps {
  slot?: MediaSlot;
  sceneKey?: string;
  colorPreset?: ColorPreset;
  blurPx?: number;
  brightness?: number;
  saturate?: number;
  scale?: number;
  tintColor?: string;
}

export const BlurredBackdrop: React.FC<BlurredBackdropProps> = ({
  slot,
  sceneKey,
  colorPreset = 'original',
  blurPx = 36,
  brightness = 0.56,
  saturate = 1.15,
  scale = 1.18,
  tintColor,
}) => {
  const preset = COLOR_PRESETS[colorPreset];
  const hasUrl = Boolean(slot?.url);
  const isVideo = slot?.mediaType === 'video';
  const resolvedScene = slot?.placeholderScene ?? sceneKey ?? 'studio-noir';

  const filterChain = [
    preset.cssFilter !== 'none' ? preset.cssFilter : '',
    `blur(${blurPx}px)`,
    `brightness(${brightness})`,
    `saturate(${saturate})`,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#090a0e' }}>
      <AbsoluteFill
        style={{
          filter: filterChain,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {hasUrl && slot?.url ? (
          isVideo ? (
            <Video
              src={slot.url}
              muted
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <Img
              src={slot.url}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          )
        ) : (
          <PlaceholderArtwork sceneKey={resolvedScene} subtle />
        )}
      </AbsoluteFill>

      {tintColor && (
        <AbsoluteFill
          style={{
            backgroundColor: tintColor,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
