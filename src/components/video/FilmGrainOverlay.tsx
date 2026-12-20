import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

export interface FilmGrainOverlayProps {
  opacity?: number;
  scratches?: boolean;
  flicker?: boolean;
  vignette?: number;
  warmVignette?: boolean;
}

export const FilmGrainOverlay: React.FC<FilmGrainOverlayProps> = ({
  opacity = 0.09,
  scratches = false,
  flicker = false,
  vignette,
  warmVignette = false,
}) => {
  const frame = useCurrentFrame();
  const seedX = ((frame * 37) % 120) - 60;
  const seedY = ((frame * 53) % 120) - 60;

  // Deterministic analog projector micro-flicker
  const flickerOpacity = flicker
    ? 0.03 + Math.abs(Math.sin(frame * 1.9)) * 0.045
    : 0;

  // Deterministic vertical Super-8 emulsion scratch coordinate
  const scratchX = ((frame * 79 + 13) % 92) + 4;
  const showScratch = scratches && frame % 5 !== 0;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Animated 35mm / Super-8 Grain Texture */}
      <AbsoluteFill
        style={{
          opacity,
          mixBlendMode: 'overlay',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '-100px',
            transform: `translate(${seedX}px, ${seedY}px)`,
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.65) 0.6px, transparent 0.6px), radial-gradient(rgba(0,0,0,0.6) 0.7px, transparent 0.7px)',
            backgroundSize: '4px 4px, 6px 6px',
            backgroundPosition: '0 0, 2px 3px',
          }}
        />
      </AbsoluteFill>

      {/* Subtle Vertical Emulsion Scratches & Dust Specks */}
      {showScratch && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${scratchX}%`,
            width: 1.2,
            background:
              'linear-gradient(180deg, transparent 5%, rgba(255,245,220,0.22) 35%, rgba(255,245,220,0.08) 70%, transparent 95%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Subtle Projector Exposure Flicker */}
      {flicker && (
        <AbsoluteFill
          style={{
            backgroundColor: '#fff5e0',
            opacity: flickerOpacity,
            mixBlendMode: 'soft-light',
          }}
        />
      )}

      {/* Optional Integrated Vignette */}
      {typeof vignette === 'number' && vignette > 0 && (
        <VignetteOverlay strength={vignette} warm={warmVignette} />
      )}
    </AbsoluteFill>
  );
};

export interface VignetteOverlayProps {
  strength?: number;
  warm?: boolean;
}

export const VignetteOverlay: React.FC<VignetteOverlayProps> = ({
  strength = 0.55,
  warm = false,
}) => {
  const edgeColor = warm
    ? `rgba(26, 14, 8, ${strength})`
    : `rgba(5, 6, 10, ${strength})`;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background: `radial-gradient(ellipse at center, transparent 42%, ${edgeColor} 100%)`,
      }}
    />
  );
};
