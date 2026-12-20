import React from 'react';
import { Audio } from 'remotion';
import type { AudioTrack, MediaSlot } from '../../templates/types';

export {
  BlurredBackdrop,
  PlaceholderArtwork,
  type BlurredBackdropProps,
  type PlaceholderArtworkProps,
} from './BlurredBackdrop';
export { KenBurnsFrame, type KenBurnsFrameProps } from './KenBurnsFrame';
export {
  FilmGrainOverlay,
  VignetteOverlay,
  type FilmGrainOverlayProps,
  type VignetteOverlayProps,
} from './FilmGrainOverlay';
export {
  LightLeakTransition,
  type LightLeakTransitionProps,
} from './LightLeakTransition';
export {
  AnimatedCaption,
  type AnimatedCaptionProps,
} from './AnimatedCaption';

export const BackgroundAudio: React.FC<{ audioTrack: AudioTrack }> = ({
  audioTrack,
}) => {
  if (!audioTrack.url) {
    return null;
  }
  return React.createElement(Audio, {
    src: audioTrack.url,
    volume: audioTrack.volume,
  });
};

export interface SlotSegment {
  slot: MediaSlot;
  index: number;
  start: number;
  duration: number;
}

/**
 * Computes evenly distributed or weighted frame segments for declarative slot sequencing.
 */
export function computeSlotSegments(
  slots: MediaSlot[],
  totalDurationInFrames: number,
  options?: { startOffset?: number; overlapFrames?: number },
): SlotSegment[] {
  const startOffset = options?.startOffset ?? 0;
  const overlap = options?.overlapFrames ?? 0;
  const count = Math.max(1, slots.length);
  const budget = Math.max(30, totalDurationInFrames - startOffset);
  const perSlot = Math.floor((budget + overlap * (count - 1)) / count);

  return slots.map((slot, index) => {
    const start = startOffset + index * Math.max(1, perSlot - overlap);
    const duration =
      index === slots.length - 1
        ? Math.max(12, totalDurationInFrames - start)
        : Math.max(12, perSlot);
    return { slot, index, start, duration };
  });
}
