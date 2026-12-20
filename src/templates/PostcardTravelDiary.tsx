import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  AnimatedCaption,
  BackgroundAudio,
  FilmGrainOverlay,
  KenBurnsFrame,
  VignetteOverlay,
} from '../components/video';
import { FONT_THEMES } from './styles';
import type {
  KenBurnsMotion,
  MediaSlot,
  TemplateRenderProps,
  VideoTemplate,
} from './types';

const CROSSFADE = 16;

const DEFAULT_SLOTS: MediaSlot[] = [
  {
    id: 'ptd-1',
    label: 'Opening Horizon',
    acceptedType: 'both',
    durationInFrames: 112,
    caption: 'First golden light over the cliffs',
    transition: 'fade',
    placeholderScene: 'amalfi-sunset',
  },
  {
    id: 'ptd-2',
    label: 'Morning Coffee',
    acceptedType: 'both',
    durationInFrames: 112,
    caption: 'Espresso on a quiet limestone terrace',
    transition: 'fade',
    placeholderScene: 'terracotta-morning',
  },
  {
    id: 'ptd-3',
    label: 'Coastal Drive',
    acceptedType: 'both',
    durationInFrames: 112,
    caption: 'Salt air and winding coastal turns',
    transition: 'fade',
    placeholderScene: 'coastal-film',
  },
  {
    id: 'ptd-4',
    label: 'Afternoon Dip',
    acceptedType: 'both',
    durationInFrames: 112,
    caption: 'Deep Mediterranean afternoon blue',
    transition: 'fade',
    placeholderScene: 'pacific-blue',
  },
  {
    id: 'ptd-5',
    label: 'Golden Alleyway',
    acceptedType: 'both',
    durationInFrames: 112,
    caption: 'Lanterns flickering on warm stone',
    transition: 'fade',
    placeholderScene: 'desert-gold',
  },
  {
    id: 'ptd-6',
    label: 'Twilight Finale',
    acceptedType: 'both',
    durationInFrames: 115,
    caption: 'Holding onto the last amber glow',
    transition: 'fade',
    placeholderScene: 'kyoto-dusk',
  },
];

const MOTIONS: KenBurnsMotion[] = [
  'zoom-in',
  'pan-right',
  'zoom-out',
  'pan-left',
  'drift',
  'zoom-in',
];

export const PostcardTravelDiary: React.FC<TemplateRenderProps> = ({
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
  const activeSlots = slots.length > 0 ? slots : DEFAULT_SLOTS;

  // Overlapping start frames so cross-dissolves stay silky smooth with zero dead gaps
  const slotSegments = activeSlots.reduce<
    Array<{ start: number; duration: number; index: number }>
  >((acc, slot, index) => {
    const prev = acc[index - 1];
    const start = prev ? prev.start + prev.duration - CROSSFADE : 0;
    const duration =
      index === activeSlots.length - 1
        ? Math.max(slot.durationInFrames, durationInFrames - start)
        : slot.durationInFrames;
    acc.push({ start, duration, index });
    return acc;
  }, []);

  // Visible early so Frame 0 immediately showcases rich postcard framing & typography
  const hookOpacity = interpolate(frame, [0, 12, 92, 118], [0.92, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hookTranslateY = interpolate(frame, [0, 22], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const badgeSpring = spring({
    frame: frame + 6,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const stampSpring = spring({
    frame: frame + 4,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.85 },
  });
  const stampScale = interpolate(stampSpring, [0, 1], [1.08, 1]);

  const closingStart = Math.max(0, durationInFrames - 92);
  const closingOpacity = interpolate(
    frame,
    [closingStart, closingStart + 24, durationInFrames - 6, durationInFrames],
    [0, 1, 1, 0.96],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Classic airmail crimson & navy diagonal stripe gradient
  const airmailStripePattern =
    'repeating-linear-gradient(-45deg, #d94848 0px, #d94848 16px, #f7f0e2 16px, #f7f0e2 26px, #2563eb 26px, #2563eb 42px, #f7f0e2 42px, #f7f0e2 52px)';
  const outerBorderThick = isVertical ? 14 : 12;
  const ivoryLip = isVertical ? 10 : 8;
  const frameInset = outerBorderThick + ivoryLip;

  return (
    <AbsoluteFill style={{ backgroundColor: '#f5ede0', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Outer Warm Ivory Postcard Canvas with Classic Dashed/Diagonal Airmail Border */}
      <AbsoluteFill
        style={{
          backgroundImage: airmailStripePattern,
          padding: outerBorderThick,
        }}
      >
        {/* Warm ivory inner postcard border mat */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            backgroundColor: '#f7f0e2',
            padding: ivoryLip,
            borderRadius: 6,
            boxShadow: 'inset 0 0 0 1px rgba(42, 32, 24, 0.14)',
          }}
        >
          {/* Full-bleed Photo Window inside the Airmail Frame */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 4,
              overflow: 'hidden',
              backgroundColor: '#1a1410',
              boxShadow: 'inset 0 0 0 1px rgba(255, 248, 236, 0.28)',
            }}
          >
            {slotSegments.map(({ start, duration, index }) => {
              const slot = activeSlots[index];
              const motion = MOTIONS[index % MOTIONS.length];
              return (
                <Sequence
                  key={slot.id}
                  from={start}
                  durationInFrames={duration}
                >
                  <PostcardSlide
                    slot={slot}
                    index={index}
                    total={activeSlots.length}
                    duration={duration}
                    isFirst={index === 0}
                    isLast={index === activeSlots.length - 1}
                    isVertical={isVertical}
                    colorPreset={colorPreset}
                    mediaFit={mediaFit}
                    motion={motion}
                    fontBody={font.bodyFamily}
                    hideCaptionForClosing={
                      index === activeSlots.length - 1 &&
                      Boolean(closingLine.trim())
                    }
                  />
                </Sequence>
              );
            })}

            {/* Warm cinema vignette + 35mm film grain */}
            <VignetteOverlay strength={0.5} warm />
            <FilmGrainOverlay opacity={0.1} />

            {/* Subtle inner dashed postcard hairline accent */}
            <AbsoluteFill
              style={{
                pointerEvents: 'none',
                padding: isVertical ? 18 : 16,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  border: '1.5px dashed rgba(255, 246, 232, 0.28)',
                  borderRadius: 3,
                }}
              />
            </AbsoluteFill>
          </div>
        </div>
      </AbsoluteFill>

      {/* Vintage Corner Location Stamp Badge (Top-Left) */}
      {location.trim() && (
        <div
          style={{
            position: 'absolute',
            top: frameInset + (isVertical ? 42 : 34),
            left: frameInset + (isVertical ? 38 : 42),
            transform: `translateY(${(1 - badgeSpring) * -14}px)`,
            opacity: badgeSpring,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: `${isVertical ? 10 : 8}px ${isVertical ? 18 : 16}px`,
            border: '1.5px dashed rgba(255, 244, 226, 0.65)',
            backgroundColor: 'rgba(20, 15, 11, 0.52)',
            backdropFilter: 'blur(8px)',
            borderRadius: 4,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28)',
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '9999px',
              backgroundColor: '#d94848',
              boxShadow: '0 0 10px rgba(217, 72, 72, 0.85)',
            }}
          />
          <span
            style={{
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 21 : 18,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#fff8ec',
              fontWeight: 600,
            }}
          >
            {location}
          </span>
        </div>
      )}

      {/* Angled Vintage Postage Stamp + Circular Wavy Postmark Cancellation (Top-Right) */}
      <VintagePostageStamp
        isVertical={isVertical}
        frameInset={frameInset}
        scale={stampScale}
        accentFamily={font.accentFamily}
      />

      {/* Opening Hook Title */}
      {hookTitle.trim() && hookOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: isVertical ? '0 92px' : '0 220px',
            pointerEvents: 'none',
            opacity: hookOpacity,
            transform: `translateY(${hookTranslateY}px)`,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              fontFamily: font.displayFamily,
              fontSize: isVertical ? 84 : 78,
              lineHeight: 1.08,
              fontWeight: 600,
              fontStyle: fontTheme === 'editorial-serif' ? 'italic' : 'normal',
              color: '#FFF9F0',
              textShadow: '0 10px 40px rgba(0, 0, 0, 0.62)',
              letterSpacing: '-0.01em',
            }}
          >
            {hookTitle}
          </div>
          <div
            style={{
              marginTop: 22,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                width: 34,
                height: 2,
                backgroundColor: '#d94848',
              }}
            />
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: 9999,
                backgroundColor: '#fff6e8',
              }}
            />
            <div
              style={{
                width: 34,
                height: 2,
                backgroundColor: '#2563eb',
              }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* Final Closing Line Overlay */}
      {closingLine.trim() && closingOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: frameInset + (isVertical ? 148 : 96),
            left: frameInset + 48,
            right: frameInset + 48,
            textAlign: 'center',
            opacity: closingOpacity,
            pointerEvents: 'none',
          }}
        >
          <AnimatedCaption
            eyebrow="POSTSCRIPT · PAR AVION"
            text={closingLine}
            fontTheme={fontTheme}
            variant="editorial"
            align="center"
            size={isVertical ? 46 : 42}
            color="#FFF8ED"
            accentColor="#F5C27A"
            delay={closingStart}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

interface VintagePostageStampProps {
  isVertical: boolean;
  frameInset: number;
  scale: number;
  accentFamily: string;
}

const VintagePostageStamp: React.FC<VintagePostageStampProps> = ({
  isVertical,
  frameInset,
  scale,
  accentFamily,
}) => {
  const stampW = isVertical ? 156 : 138;
  const stampH = isVertical ? 192 : 170;

  return (
    <div
      style={{
        position: 'absolute',
        top: frameInset + (isVertical ? 36 : 28),
        right: frameInset + (isVertical ? 36 : 44),
        width: stampW,
        height: stampH,
        transform: `rotate(7deg) scale(${scale})`,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        filter: 'drop-shadow(0 12px 22px rgba(0, 0, 0, 0.44))',
      }}
    >
      {/* Serrated Postage Stamp Paper Silhouette */}
      <svg
        viewBox="0 0 160 196"
        width="100%"
        height="100%"
        style={{ display: 'block', overflow: 'visible' }}
      >
        <defs>
          <mask id="postcard-stamp-perf-mask">
            <rect x="0" y="0" width="160" height="196" fill="white" />
            {/* Top & bottom semicircular perforations */}
            {Array.from({ length: 10 }).map((_, i) => {
              const cx = 8 + i * 16;
              return (
                <React.Fragment key={`tb-${i}`}>
                  <circle cx={cx} cy={0} r={4.5} fill="black" />
                  <circle cx={cx} cy={196} r={4.5} fill="black" />
                </React.Fragment>
              );
            })}
            {/* Left & right semicircular perforations */}
            {Array.from({ length: 12 }).map((_, i) => {
              const cy = 10 + i * 16;
              return (
                <React.Fragment key={`lr-${i}`}>
                  <circle cx={0} cy={cy} r={4.5} fill="black" />
                  <circle cx={160} cy={cy} r={4.5} fill="black" />
                </React.Fragment>
              );
            })}
          </mask>
          <linearGradient id="stamp-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="52%" stopColor="#d94848" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Warm cream vintage stamp stock */}
        <rect
          x="0"
          y="0"
          width="160"
          height="196"
          fill="#f8f1e1"
          mask="url(#postcard-stamp-perf-mask)"
        />

        {/* Inner double engraved border */}
        <rect
          x="12"
          y="12"
          width="136"
          height="172"
          fill="none"
          stroke="#2563eb"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
        <rect
          x="16"
          y="16"
          width="128"
          height="164"
          fill="none"
          stroke="#b91c1c"
          strokeWidth="1"
        />

        {/* Mini Scenic Stamp Illustration Motif */}
        <g clipPath="inset(0 round 2px)">
          <rect x="22" y="42" width="116" height="102" fill="url(#stamp-sky-grad)" />
          {/* Sun disc */}
          <circle cx="104" cy="72" r="14" fill="#fef3c7" opacity="0.92" />
          {/* Distant coastal cliffs */}
          <path
            d="M22 114 L52 88 L82 106 L112 90 L138 104 L138 144 L22 144 Z"
            fill="#1e293b"
            opacity="0.72"
          />
          {/* Foreground ocean waves */}
          <path
            d="M22 124 Q50 116 80 124 T138 122 L138 144 L22 144 Z"
            fill="#1d4ed8"
            opacity="0.86"
          />
          <path
            d="M22 134 Q54 128 84 134 T138 132 L138 144 L22 144 Z"
            fill="#0f172a"
            opacity="0.88"
          />
          {/* Mini silhouette biplane / bird accent */}
          <path
            d="M44 68 L62 63 L55 71 L64 73 L44 68 Z"
            fill="#fff8ec"
            opacity="0.9"
          />
        </g>

        {/* AIR MAIL header typography */}
        <text
          x="80"
          y="34"
          textAnchor="middle"
          fill="#1e3a8a"
          fontFamily={accentFamily}
          fontSize="11.5"
          fontWeight="800"
          letterSpacing="2.4"
        >
          AIR MAIL · 35¢
        </text>

        {/* Bottom vintage stamp caption */}
        <text
          x="80"
          y="166"
          textAnchor="middle"
          fill="#991b1b"
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fontSize="11"
          fontWeight="700"
          letterSpacing="1.2"
        >
          PAR AVION · 35MM
        </text>

        {/* Circular Wavy Postmark Cancellation Lines overlapping left/bottom-left stamp edge */}
        <g
          transform="translate(-44, 96) rotate(-14)"
          opacity="0.78"
          stroke="#1c1917"
          fill="none"
        >
          {/* Outer & inner postmark ink rings */}
          <circle cx="42" cy="42" r="36" strokeWidth="2.1" />
          <circle cx="42" cy="42" r="26" strokeWidth="1.2" strokeDasharray="3 2" />
          <text
            x="42"
            y="38"
            textAnchor="middle"
            fill="#1c1917"
            stroke="none"
            fontFamily={accentFamily}
            fontSize="7.5"
            fontWeight="800"
            letterSpacing="1.4"
          >
            POSTE
          </text>
          <text
            x="42"
            y="49"
            textAnchor="middle"
            fill="#1c1917"
            stroke="none"
            fontFamily={accentFamily}
            fontSize="7"
            fontWeight="700"
            letterSpacing="1.1"
          >
            AIR MAIL
          </text>

          {/* 5 parallel wavy cancellation lines sweeping onto the stamp */}
          {[22, 32, 42, 52, 62].map((yPos, lineIdx) => (
            <path
              key={`wave-${lineIdx}`}
              d={`M80 ${yPos} Q94 ${yPos - 6} 108 ${yPos} T136 ${yPos} T164 ${yPos}`}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}
        </g>
      </svg>
    </div>
  );
};

interface PostcardSlideProps {
  slot: MediaSlot;
  index: number;
  total: number;
  duration: number;
  isFirst: boolean;
  isLast: boolean;
  isVertical: boolean;
  colorPreset: TemplateRenderProps['colorPreset'];
  mediaFit: TemplateRenderProps['mediaFit'];
  motion: KenBurnsMotion;
  fontBody: string;
  hideCaptionForClosing: boolean;
}

const PostcardSlide: React.FC<PostcardSlideProps> = ({
  slot,
  index,
  total,
  duration,
  isFirst,
  isLast,
  isVertical,
  colorPreset,
  mediaFit,
  motion,
  fontBody,
  hideCaptionForClosing,
}) => {
  const frame = useCurrentFrame();

  // Frame 0 is immediately visible at full opacity (no black fade-in on slide 0)
  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [0, CROSSFADE], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const fadeOut = isLast
    ? 1
    : interpolate(frame, [duration - CROSSFADE, duration], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const captionFadeEnd = hideCaptionForClosing
    ? Math.max(24, duration - 96)
    : duration - 6;

  const captionOpacity = interpolate(
    frame,
    [10, 24, Math.max(25, captionFadeEnd - 14), captionFadeEnd],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      <KenBurnsFrame
        slot={slot}
        colorPreset={colorPreset}
        mediaFit={mediaFit}
        motion={motion}
        durationInFrames={duration}
        intensity={0.95}
      />

      {/* Soft bottom gradient for serif caption readability */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '38%',
          background:
            'linear-gradient(to top, rgba(12, 9, 6, 0.74) 0%, rgba(12, 9, 6, 0.25) 55%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Bottom-center editorial serif caption */}
      {slot.caption.trim() && captionOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? 96 : 62,
            left: 64,
            right: 64,
            textAlign: 'center',
            opacity: captionOpacity,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: fontBody,
              fontSize: isVertical ? 40 : 35,
              fontStyle: 'italic',
              color: '#FFF9F0',
              letterSpacing: '0.01em',
              textShadow: '0 4px 18px rgba(0, 0, 0, 0.68)',
            }}
          >
            “{slot.caption}”
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 16,
              letterSpacing: '0.22em',
              color: 'rgba(255, 240, 218, 0.7)',
            }}
          >
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const postcardTravelDiaryTemplate: VideoTemplate = {
  id: 'postcard-travel-diary',
  compositionId: 'PostcardTravelDiary',
  name: 'Postcard Travel Diary',
  category: 'travel',
  description:
    'Vintage airmail postcard framing with crimson-and-navy dashed borders, angled serrated postage stamp with wavy postmark, slow Ken Burns drift, 35mm grain, and silky cross-dissolves.',
  tags: ['Airmail Frame', '35mm Film', 'Ken Burns'],
  accentGradient:
    'linear-gradient(135deg, #c2410c 0%, #ea580c 45%, #fbbf24 100%)',
  durationInFrames: 600,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: 'Postcards from the Coast',
  defaultLocation: 'AMALFI · 40.63°N',
  defaultClosingLine: 'Wish you were here.',
  slots: DEFAULT_SLOTS,
  component: PostcardTravelDiary,
};
