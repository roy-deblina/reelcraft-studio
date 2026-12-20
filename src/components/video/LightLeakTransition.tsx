import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import type { LightLeakHue } from '../../templates/types';

export interface LightLeakTransitionProps {
  intensity?: number;
  durationInFrames?: number;
  entryFrames?: number;
  exitFrames?: number;
  hue?: LightLeakHue;
  whiteFlash?: boolean;
}

const LEAK_GRADIENTS: Record<LightLeakHue, string> = {
  amber:
    'radial-gradient(circle at 20% 30%, rgba(255, 198, 107, 0.92) 0%, rgba(255, 107, 61, 0.55) 38%, transparent 72%)',
  rose:
    'radial-gradient(circle at 80% 40%, rgba(255, 138, 196, 0.88) 0%, rgba(244, 63, 94, 0.45) 40%, transparent 74%)',
  cyan:
    'radial-gradient(circle at 50% 25%, rgba(125, 211, 252, 0.86) 0%, rgba(139, 92, 246, 0.45) 42%, transparent 74%)',
  'warm-gold':
    'linear-gradient(125deg, rgba(255, 162, 68, 0.85) 0%, rgba(255, 224, 130, 0.42) 32%, transparent 66%)',
  violet:
    'radial-gradient(circle at 75% 22%, rgba(196, 181, 253, 0.82) 0%, rgba(124, 58, 237, 0.44) 40%, transparent 74%)',
};

export const LightLeakTransition: React.FC<LightLeakTransitionProps> = ({
  intensity,
  durationInFrames,
  entryFrames = 12,
  exitFrames = 8,
  hue = 'amber',
  whiteFlash = false,
}) => {
  const frame = useCurrentFrame();

  let computedIntensity = intensity ?? 0;
  if (typeof intensity !== 'number' && typeof durationInFrames === 'number') {
    let entry = 0;
    if (entryFrames > 2) {
      entry = interpolate(frame, [0, 2, entryFrames], [0.95, 0.72, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    } else if (entryFrames > 0) {
      entry = interpolate(frame, [0, entryFrames], [0.92, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }

    let exit = 0;
    if (exitFrames > 0 && durationInFrames > 0) {
      const exitStart = Math.max(0, durationInFrames - exitFrames);
      if (exitStart < durationInFrames) {
        exit = interpolate(frame, [exitStart, durationInFrames], [0, 0.68], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
      }
    }

    computedIntensity = Math.max(entry, exit);
  }

  const flashOpacity =
    whiteFlash && frame < 5
      ? interpolate(frame, [0, 5], [0.36, 0], { extrapolateRight: 'clamp' })
      : 0;

  if (computedIntensity <= 0.01 && flashOpacity <= 0.01) {
    return null;
  }

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#fff6e8',
            opacity: flashOpacity,
            mixBlendMode: 'screen',
          }}
        />
      )}

      {computedIntensity > 0.01 && (
        <AbsoluteFill
          style={{
            opacity: interpolate(computedIntensity, [0, 1], [0, 0.86], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            background: LEAK_GRADIENTS[hue],
            mixBlendMode: 'screen',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
