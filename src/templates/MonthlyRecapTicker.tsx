import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {
  LightLeakHue,
  TemplateRenderProps,
  VideoTemplate,
} from './types';
import { FONT_THEMES } from './styles';
import {
  AnimatedCaption,
  BackgroundAudio,
  FilmGrainOverlay,
  KenBurnsFrame,
  LightLeakTransition,
  computeSlotSegments,
} from '../components/video';

const MONTHS = [
  { num: '01', short: 'JAN', full: 'JANUARY' },
  { num: '02', short: 'FEB', full: 'FEBRUARY' },
  { num: '03', short: 'MAR', full: 'MARCH' },
  { num: '04', short: 'APR', full: 'APRIL' },
  { num: '05', short: 'MAY', full: 'MAY' },
  { num: '06', short: 'JUN', full: 'JUNE' },
  { num: '07', short: 'JUL', full: 'JULY' },
  { num: '08', short: 'AUG', full: 'AUGUST' },
  { num: '09', short: 'SEP', full: 'SEPTEMBER' },
  { num: '10', short: 'OCT', full: 'OCTOBER' },
  { num: '11', short: 'NOV', full: 'NOVEMBER' },
  { num: '12', short: 'DEC', full: 'DECEMBER' },
];

const LEAK_HUES: LightLeakHue[] = [
  'cyan',
  'violet',
  'rose',
  'warm-gold',
  'amber',
  'cyan',
  'warm-gold',
  'amber',
  'cyan',
  'amber',
  'violet',
  'rose',
];

export const MonthlyRecapTicker: React.FC<TemplateRenderProps> = ({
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

  const visibleSlots = slots.slice(0, 12);
  const segments = computeSlotSegments(visibleSlots, durationInFrames);

  const activeSeg =
    segments.find(
      (seg) => frame >= seg.start && frame < seg.start + seg.duration,
    ) ?? segments[segments.length - 1];

  const activeIndex = activeSeg ? activeSeg.index : 0;
  const localFrame = activeSeg ? frame - activeSeg.start : 0;

  // Vertical split-flap spring for kinetic month flip synced to every cut
  const flipSpring = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.55 },
  });

  // Bold centered year/title hook is prominent across the opening beats, then settles softly
  const heroHookOpacity = interpolate(frame, [0, 6, 76, 102], [1, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const heroHookScale = spring({
    frame: frame + 4,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.75 },
  });

  const closingSpring = spring({
    frame: Math.max(0, frame - (durationInFrames - 45)),
    fps,
    config: { damping: 15, stiffness: 190, mass: 0.65 },
  });
  const showClosing =
    frame >= durationInFrames - 45 && Boolean(closingLine.trim());

  const activeMonth = MONTHS[activeIndex % MONTHS.length] ?? MONTHS[0];
  const prevMonth =
    activeIndex > 0 ? MONTHS[(activeIndex - 1) % MONTHS.length] : null;

  const tickerHeight = isVertical ? 116 : 94;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090a10', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* Rapid 12-Clip Montage (JAN -> DEC) */}
      {segments.map((seg) => {
        const month = MONTHS[seg.index % MONTHS.length] ?? MONTHS[0];
        const hue = LEAK_HUES[seg.index % LEAK_HUES.length];

        return (
          <Sequence
            key={seg.slot.id}
            from={seg.start}
            durationInFrames={seg.duration}
          >
            <AbsoluteFill>
              <KenBurnsFrame
                slot={seg.slot}
                colorPreset={colorPreset}
                mediaFit={mediaFit}
                motion="punch-zoom"
                durationInFrames={seg.duration}
                intensity={1.06}
              />

              {/* Top & Bottom Readability Scrims */}
              <AbsoluteFill
                style={{
                  background:
                    'linear-gradient(180deg, rgba(8,10,16,0.72) 0%, transparent 30%, transparent 56%, rgba(8,10,16,0.86) 100%)',
                  pointerEvents: 'none',
                }}
              />

              <LightLeakTransition
                durationInFrames={seg.duration}
                entryFrames={8}
                exitFrames={5}
                hue={hue}
                whiteFlash={seg.index > 0}
              />

              {/* Per-Month Caption */}
              <div
                style={{
                  position: 'absolute',
                  left: isVertical ? 54 : 88,
                  right: isVertical ? 54 : 88,
                  bottom: isVertical ? 174 : 96,
                  zIndex: 25,
                }}
              >
                <AnimatedCaption
                  text={seg.slot.caption}
                  eyebrow={`${month.num} · ${month.full} — ${seg.slot.label}`}
                  fontTheme={fontTheme}
                  variant="slide-up"
                  align="left"
                  size={isVertical ? 46 : 38}
                  color="#FFFFFF"
                  accentColor="#FBBF24"
                  delay={1}
                  durationInFrames={seg.duration}
                />
              </div>
            </AbsoluteFill>
          </Sequence>
        );
      })}

      {/* Top 12-Segment Year Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 46 : 26,
          left: isVertical ? 44 : 72,
          right: isVertical ? 44 : 72,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          zIndex: 35,
        }}
      >
        <div style={{ display: 'flex', gap: isVertical ? 6 : 8 }}>
          {segments.map((seg) => {
            const fill = interpolate(
              frame,
              [seg.start, seg.start + seg.duration],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            return (
              <div
                key={`bar-${seg.slot.id}`}
                style={{
                  flex: 1,
                  height: 5,
                  borderRadius: 9999,
                  backgroundColor: 'rgba(255, 255, 255, 0.22)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${fill * 100}%`,
                    height: '100%',
                    background:
                      'linear-gradient(90deg, #F59E0B 0%, #EC4899 100%)',
                    borderRadius: 9999,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Compact 12-Month Micro Strip */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: isVertical ? 14 : 13,
            letterSpacing: '0.06em',
          }}
        >
          {MONTHS.slice(0, visibleSlots.length).map((m, idx) => {
            const isCurrent = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <span
                key={m.short}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontWeight: isCurrent ? 800 : 500,
                  color: isCurrent
                    ? '#FBBF24'
                    : isPast
                      ? 'rgba(255, 255, 255, 0.72)'
                      : 'rgba(255, 255, 255, 0.34)',
                  transform: isCurrent ? 'scale(1.16)' : 'scale(1)',
                }}
              >
                {m.short}
              </span>
            );
          })}
        </div>
      </div>

      {/* Upper HUD: Compact Header + Vertical Split-Flap Month Ticker */}
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 102 : 76,
          left: isVertical ? 44 : 72,
          right: isVertical ? 44 : 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          zIndex: 35,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {location.trim() && (
            <span
              style={{
                fontFamily: font.accentFamily,
                fontSize: isVertical ? 17 : 14,
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                color: '#FDE68A',
              }}
            >
              {location}
            </span>
          )}
          {hookTitle.trim() && (
            <span
              style={{
                fontFamily: font.displayFamily,
                fontSize: isVertical ? 32 : 26,
                fontWeight: 700,
                color: '#FFFFFF',
                opacity: interpolate(heroHookOpacity, [0, 1], [0.95, 0.25]),
                textShadow: '0 4px 18px rgba(0, 0, 0, 0.6)',
              }}
            >
              {hookTitle}
            </span>
          )}
        </div>

        {/* Kinetic Vertical Split-Flap Month Indicator (JAN → DEC) */}
        <div
          style={{
            position: 'relative',
            width: isVertical ? 228 : 196,
            height: tickerHeight,
            borderRadius: 16,
            backgroundColor: 'rgba(10, 12, 20, 0.84)',
            border: '1.5px solid rgba(251, 191, 36, 0.5)',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(12px)',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          {/* Previous Month flipping upward out */}
          {prevMonth && localFrame < 14 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                transform: `translateY(${interpolate(flipSpring, [0, 1], [0, -tickerHeight])}px) perspective(500px) rotateX(${interpolate(flipSpring, [0, 1], [0, 58])}deg)`,
                opacity: interpolate(flipSpring, [0, 0.55], [0.9, 0], {
                  extrapolateRight: 'clamp',
                }),
              }}
            >
              <span
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: isVertical ? 26 : 22,
                  fontWeight: 700,
                  color: 'rgba(251, 191, 36, 0.72)',
                }}
              >
                {prevMonth.num}
              </span>
              <span
                style={{
                  fontFamily: font.displayFamily,
                  fontSize: isVertical ? 54 : 44,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: '#FFFFFF',
                  lineHeight: 1,
                }}
              >
                {prevMonth.short}
              </span>
            </div>
          )}

          {/* Active Month flipping vertically into place */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              transform: `translateY(${interpolate(flipSpring, [0, 1], [tickerHeight * 0.85, 0])}px) perspective(500px) rotateX(${interpolate(flipSpring, [0, 1], [-62, 0])}deg)`,
              transformOrigin: 'center center',
            }}
          >
            <span
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: isVertical ? 26 : 22,
                fontWeight: 800,
                color: '#FBBF24',
              }}
            >
              {activeMonth.num}
            </span>
            <span
              style={{
                fontFamily: font.displayFamily,
                fontSize: isVertical ? 54 : 44,
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: '#FFFFFF',
                lineHeight: 1,
              }}
            >
              {activeMonth.short}
            </span>
          </div>

          {/* Authentic Split-Flap Center Hinge Line */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '50%',
              height: 1.5,
              backgroundColor: 'rgba(0, 0, 0, 0.55)',
              boxShadow: '0 1px 0 rgba(255, 255, 255, 0.12)',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>

      {/* Bold Centered Year / Title Hook (Opening Impact Overlay) */}
      {hookTitle.trim() && heroHookOpacity > 0.02 && (
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isVertical ? '0 64px' : '0 140px',
            opacity: heroHookOpacity,
            zIndex: 32,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              transform: `scale(${interpolate(heroHookScale, [0, 1], [0.9, 1])})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              padding: isVertical ? '30px 42px' : '24px 48px',
              borderRadius: 24,
              backgroundColor: 'rgba(10, 12, 20, 0.54)',
              border: '1.5px solid rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 26px 76px rgba(0, 0, 0, 0.55)',
            }}
          >
            <span
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: isVertical ? 20 : 17,
                fontWeight: 700,
                letterSpacing: '0.28em',
                color: '#FBBF24',
                textTransform: 'uppercase',
              }}
            >
              JAN → DEC · 12 CHAPTERS
            </span>
            <div
              style={{
                fontFamily: font.displayFamily,
                fontSize: isVertical ? 78 : 66,
                fontWeight: 800,
                lineHeight: 1.04,
                textAlign: 'center',
                color: '#FFFFFF',
                letterSpacing: '-0.01em',
                textShadow: '0 10px 34px rgba(0, 0, 0, 0.65)',
              }}
            >
              {hookTitle}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Closing Year-End Pill over DEC */}
      {showClosing && (
        <div
          style={{
            position: 'absolute',
            left: isVertical ? 54 : 88,
            bottom: isVertical ? 76 : 30,
            zIndex: 40,
            opacity: closingSpring,
            transform: `translateY(${interpolate(closingSpring, [0, 1], [16, 0])}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 24px',
              borderRadius: 9999,
              background:
                'linear-gradient(135deg, rgba(245,158,11,0.94) 0%, rgba(236,72,153,0.94) 100%)',
              color: '#FFFFFF',
              fontFamily: font.accentFamily,
              fontSize: isVertical ? 21 : 17,
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              boxShadow: '0 12px 32px rgba(236, 72, 153, 0.45)',
            }}
          >
            <span>✦</span>
            <span>{closingLine}</span>
          </div>
        </div>
      )}

      <FilmGrainOverlay opacity={0.07} vignette={0.36} />
    </AbsoluteFill>
  );
};

export const monthlyRecapTickerTemplate: VideoTemplate = {
  id: 'monthly-recap-ticker',
  compositionId: 'MonthlyRecapTicker',
  name: 'Monthly Recap Ticker (Jan → Dec)',
  category: 'storytelling',
  description:
    'Rapid 12-clip year-in-review montage with a vertical split-flap JAN→DEC ticker, 12-segment year progress bar, bold centered year hook, and per-month story captions.',
  tags: ['Year Recap', 'Jan–Dec Ticker', '12 Clips'],
  accentGradient: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 54%, #6366f1 100%)',
  durationInFrames: 540,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: '2026 IN 18 SECONDS',
  defaultLocation: 'YEAR IN MOTION · 01–12',
  defaultClosingLine: 'Here is to everything ahead',
  slots: [
    {
      id: 'mrt-1',
      label: 'Winter Peaks',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Fresh snow and a quiet reset',
      transition: 'flash',
      placeholderScene: 'snowy-peaks',
    },
    {
      id: 'mrt-2',
      label: 'Alpine Mist',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Early trains into the mountains',
      transition: 'zoom',
      placeholderScene: 'alpine-mist',
    },
    {
      id: 'mrt-3',
      label: 'Kyoto Evenings',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Lantern light along stone alleys',
      transition: 'flash',
      placeholderScene: 'kyoto-dusk',
    },
    {
      id: 'mrt-4',
      label: 'Spring In Paris',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Golden boulevards & late cafés',
      transition: 'zoom',
      placeholderScene: 'paris-boulevard',
    },
    {
      id: 'mrt-5',
      label: 'Coastal Highway',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Windows down toward the sea',
      transition: 'flash',
      placeholderScene: 'coastal-film',
    },
    {
      id: 'mrt-6',
      label: 'Island White',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Endless summer blue overhead',
      transition: 'zoom',
      placeholderScene: 'santorini-white',
    },
    {
      id: 'mrt-7',
      label: 'Tropical Sun',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Salt water and slow afternoons',
      transition: 'flash',
      placeholderScene: 'tropical-palms',
    },
    {
      id: 'mrt-8',
      label: 'Amalfi Amber',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Warmest sunset of the year',
      transition: 'zoom',
      placeholderScene: 'amalfi-sunset',
    },
    {
      id: 'mrt-9',
      label: 'High Altitude',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Mirror-still glacial waters',
      transition: 'flash',
      placeholderScene: 'himalayan-lake',
    },
    {
      id: 'mrt-10',
      label: 'Autumn Rail',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Gold leaves blurring past the glass',
      transition: 'zoom',
      placeholderScene: 'autumn-train',
    },
    {
      id: 'mrt-11',
      label: 'Nordic Pines',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Crisp air and cabin mornings',
      transition: 'flash',
      placeholderScene: 'nordic-pine',
    },
    {
      id: 'mrt-12',
      label: 'Neon Finale',
      acceptedType: 'both',
      durationInFrames: 45,
      caption: 'Midnight lights to close the chapter',
      transition: 'zoom',
      placeholderScene: 'urban-neon',
    },
  ],
  component: MonthlyRecapTicker,
};
