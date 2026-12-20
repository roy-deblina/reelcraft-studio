import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {
  CaptionAnimationVariant,
  FontTheme,
} from '../../templates/types';
import { FONT_THEMES } from '../../templates/styles';

export interface AnimatedCaptionProps {
  text: string;
  eyebrow?: string;
  fontTheme: FontTheme;
  variant?: CaptionAnimationVariant;
  align?: 'left' | 'center' | 'right';
  size?: number;
  color?: string;
  accentColor?: string;
  delay?: number;
  durationInFrames?: number;
  uppercase?: boolean;
  style?: React.CSSProperties;
}

export const AnimatedCaption: React.FC<AnimatedCaptionProps> = ({
  text,
  eyebrow,
  fontTheme,
  variant = 'slide-up',
  align = 'center',
  size = 42,
  color = '#FFFFFF',
  accentColor = '#FDE68A',
  delay = 0,
  durationInFrames,
  uppercase = false,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const font = FONT_THEMES[fontTheme];

  if (!text.trim() && !eyebrow?.trim()) {
    return null;
  }

  const localFrame = Math.max(0, frame - delay);
  const enterSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.75 },
  });

  let fadeOut = 1;
  if (typeof durationInFrames === 'number' && durationInFrames > 3) {
    const fadeEnd = durationInFrames - 2;
    const fadeStart = Math.min(
      fadeEnd - 1,
      Math.max(delay + 4, durationInFrames - 16),
    );
    if (fadeEnd > fadeStart && fadeStart >= 0) {
      fadeOut = interpolate(frame, [fadeStart, fadeEnd], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    }
  }

  const baseOpacity =
    (frame < delay ? 0 : variant === 'fade' ? interpolate(localFrame, [0, 18], [0, 1], { extrapolateRight: 'clamp' }) : enterSpring) *
    fadeOut;

  const translateY =
    variant === 'slide-up' || variant === 'editorial'
      ? interpolate(enterSpring, [0, 1], [28, 0])
      : 0;

  const fontFamily =
    variant === 'handwritten'
      ? '"Caveat", "Playfair Display", cursive'
      : variant === 'editorial'
        ? font.displayFamily
        : font.bodyFamily;

  const justifyContent =
    align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center';

  if (variant === 'word-pop') {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const stagger = Math.max(3, Math.min(7, Math.floor(48 / Math.max(1, words.length))));

    return (
      <div
        style={{
          opacity: fadeOut,
          textAlign: align,
          display: 'flex',
          flexDirection: 'column',
          alignItems: justifyContent,
          gap: 14,
          ...style,
        }}
      >
        {eyebrow?.trim() && (
          <div
            style={{
              fontFamily: font.accentFamily,
              fontSize: Math.max(15, Math.round(size * 0.34)),
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              color: accentColor,
              opacity: enterSpring,
            }}
          >
            {eyebrow}
          </div>
        )}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent,
            columnGap: Math.round(size * 0.28),
            rowGap: Math.round(size * 0.14),
          }}
        >
          {words.map((word, idx) => {
            const wordStart = delay + idx * stagger;
            const pop = spring({
              frame: Math.max(0, frame - wordStart),
              fps,
              config: { damping: 15, stiffness: 200, mass: 0.65 },
            });
            const visible = frame >= wordStart;
            const isAccent = idx === words.length - 1;
            return (
              <span
                key={`${word}-${idx}`}
                style={{
                  display: 'inline-block',
                  fontFamily: font.displayFamily,
                  fontSize: size,
                  lineHeight: 1.1,
                  fontWeight: 700,
                  textTransform: uppercase ? 'uppercase' : 'none',
                  color: isAccent ? accentColor : color,
                  opacity: visible ? pop : 0,
                  transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px)`,
                  textShadow: '0 8px 28px rgba(0, 0, 0, 0.65)',
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        opacity: baseOpacity,
        transform: `translateY(${translateY}px)`,
        textAlign: align,
        display: 'flex',
        flexDirection: 'column',
        alignItems: justifyContent,
        gap: 8,
        ...style,
      }}
    >
      {eyebrow?.trim() && (
        <span
          style={{
            fontFamily: font.accentFamily,
            fontSize: Math.max(14, Math.round(size * 0.4)),
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: accentColor,
            fontWeight: 600,
          }}
        >
          {eyebrow}
        </span>
      )}

      {text.trim() && (
        <div
          style={{
            display: variant === 'pill' ? 'inline-block' : 'block',
            ...(variant === 'pill'
              ? {
                  padding: '10px 24px',
                  borderRadius: 9999,
                  backgroundColor: 'rgba(10, 12, 18, 0.72)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                }
              : {}),
            fontFamily,
            fontSize: size,
            lineHeight: 1.18,
            fontWeight: variant === 'editorial' ? 700 : 600,
            fontStyle:
              variant === 'editorial' && fontTheme === 'editorial-serif'
                ? 'italic'
                : 'normal',
            textTransform: uppercase ? 'uppercase' : 'none',
            color,
            textShadow: '0 6px 26px rgba(0, 0, 0, 0.62)',
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
};
