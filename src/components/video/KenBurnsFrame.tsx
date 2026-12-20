import React from 'react';
import {
  AbsoluteFill,
  Img,
  Video,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {
  ColorPreset,
  KenBurnsMotion,
  MediaFitMode,
  MediaSlot,
} from '../../templates/types';
import { COLOR_PRESETS } from '../../templates/styles';
import { BlurredBackdrop, PlaceholderArtwork } from './BlurredBackdrop';

export interface KenBurnsFrameProps {
  slot: MediaSlot;
  colorPreset: ColorPreset;
  mediaFit: MediaFitMode;
  motion?: KenBurnsMotion;
  durationInFrames?: number;
  intensity?: number;
  scale?: number;
  translateX?: number;
  translateY?: number;
  rotate?: number;
  borderRadius?: number;
  style?: React.CSSProperties;
}

export const KenBurnsFrame: React.FC<KenBurnsFrameProps> = ({
  slot,
  colorPreset,
  mediaFit,
  motion = 'static',
  durationInFrames,
  intensity = 1,
  scale: explicitScale,
  translateX: explicitX,
  translateY: explicitY,
  rotate: explicitRotate,
  borderRadius,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compositionDuration } = useVideoConfig();
  const span = Math.max(
    12,
    durationInFrames ?? slot.durationInFrames ?? compositionDuration,
  );
  const preset = COLOR_PRESETS[colorPreset];
  const hasUrl = Boolean(slot.url);
  const isVideo = slot.mediaType === 'video';

  // Compute declarative Ken Burns motion unless explicitly overridden
  let autoScale = 1;
  let autoX = 0;
  let autoY = 0;
  let autoRotate = 0;

  if (motion === 'zoom-in') {
    autoScale = interpolate(frame, [0, span], [1.02, 1.02 + 0.1 * intensity], {
      extrapolateRight: 'clamp',
    });
  } else if (motion === 'zoom-out') {
    autoScale = interpolate(frame, [0, span], [1.02 + 0.1 * intensity, 1.02], {
      extrapolateRight: 'clamp',
    });
  } else if (motion === 'pan-left') {
    autoScale = 1.09;
    autoX = interpolate(frame, [0, span], [18 * intensity, -18 * intensity], {
      extrapolateRight: 'clamp',
    });
  } else if (motion === 'pan-right') {
    autoScale = 1.09;
    autoX = interpolate(frame, [0, span], [-18 * intensity, 18 * intensity], {
      extrapolateRight: 'clamp',
    });
  } else if (motion === 'drift') {
    autoScale = interpolate(frame, [0, span], [1.03, 1.03 + 0.08 * intensity], {
      extrapolateRight: 'clamp',
    });
    autoX = interpolate(frame, [0, span], [-10 * intensity, 12 * intensity], {
      extrapolateRight: 'clamp',
    });
    autoY = interpolate(frame, [0, span], [8 * intensity, -8 * intensity], {
      extrapolateRight: 'clamp',
    });
  } else if (motion === 'punch-zoom') {
    const punch = spring({
      frame,
      fps,
      config: { damping: 14, stiffness: 250, mass: 0.6 },
    });
    autoScale = interpolate(punch, [0, 1], [1.2 * intensity, 1.03]);
    autoRotate = interpolate(punch, [0, 1], [-1.8 * intensity, 0]);
  }

  const finalScale = explicitScale ?? autoScale;
  const finalX = explicitX ?? autoX;
  const finalY = explicitY ?? autoY;
  const finalRotate = explicitRotate ?? autoRotate;

  const motionStyle: React.CSSProperties = {
    transform: `translate3d(${finalX}px, ${finalY}px, 0) scale(${finalScale}) rotate(${finalRotate}deg)`,
    transformOrigin: 'center center',
    width: '100%',
    height: '100%',
    willChange: 'transform',
  };

  const renderRawMedia = (fit: 'cover' | 'contain') => {
    if (!hasUrl || !slot.url) {
      return <PlaceholderArtwork sceneKey={slot.placeholderScene} />;
    }

    const commonStyle: React.CSSProperties = {
      width: '100%',
      height: '100%',
      objectFit: fit,
      ...(fit === 'contain'
        ? {
            borderRadius: 12,
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
          }
        : {}),
    };

    if (isVideo) {
      return <Video src={slot.url} muted style={commonStyle} />;
    }

    return <Img src={slot.url} style={commonStyle} />;
  };

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        backgroundColor: '#0B0C0F',
        borderRadius,
        ...style,
      }}
    >
      {mediaFit === 'contain-blur' && hasUrl ? (
        <>
          <BlurredBackdrop
            slot={slot}
            colorPreset={colorPreset}
            blurPx={34}
            brightness={0.6}
          />
          <AbsoluteFill
            style={{
              filter: preset.cssFilter,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4%',
            }}
          >
            <div
              style={{
                ...motionStyle,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {renderRawMedia('contain')}
            </div>
          </AbsoluteFill>
        </>
      ) : (
        <AbsoluteFill style={{ filter: preset.cssFilter }}>
          <div style={motionStyle}>{renderRawMedia('cover')}</div>
        </AbsoluteFill>
      )}

      {preset.overlayColor !== 'transparent' && (
        <AbsoluteFill
          style={{
            backgroundColor: preset.overlayColor,
            mixBlendMode: preset.overlayBlend,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
