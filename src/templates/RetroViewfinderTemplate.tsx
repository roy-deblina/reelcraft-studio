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

const LEAK_HUES: LightLeakHue[] = [
  'warm-gold',
  'amber',
  'rose',
  'cyan',
  'warm-gold',
];

function formatTimecode(frame: number, fps: number): string {
  const ff = frame % fps;
  const totalSeconds = Math.floor(frame / fps);
  const ss = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const mm = totalMinutes % 60;
  const hh = Math.floor(totalMinutes / 60) % 24;

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
}

export const RetroViewfinderTemplate: React.FC<TemplateRenderProps> = ({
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

  const visibleSlots = slots.slice(0, 5);
  const segments = computeSlotSegments(visibleSlots, durationInFrames);

  const activeSeg =
    segments.find(
      (seg) => frame >= seg.start && frame < seg.start + seg.duration,
    ) ?? segments[segments.length - 1];
  const activeIndex = activeSeg ? activeSeg.index : 0;
  const localFrame = activeSeg ? frame - activeSeg.start : 0;
  const firstSlotDuration = segments[0]?.duration ?? 96;

  // Classic blinking REC ● dot (toggles cleanly every 15 frames)
  const recOn = Math.floor(frame / 15) % 2 === 0;

  // Crisp autofocus reticle snap-lock animation synced to every punch-zoom cut
  const afLock = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 230, mass: 0.58 },
  });
  const reticleScale = interpolate(afLock, [0, 1], [1.16, 1]);

  // Subtle live camcorder exposure indicator drift
  const exposureOffset = Math.sin(frame / 18) * 18 + Math.cos(frame / 9) * 6;

  // Bold opening episode title card over Slot 1 (visible immediately at Frame 0, exits cleanly before Slot 2)
  const introSpring = spring({
    frame: frame + 6,
    fps,
    config: { damping: 15, stiffness: 195, mass: 0.72 },
  });
  const titleCardOpacity = interpolate(
    frame,
    [0, 4, firstSlotDuration - 22, firstSlotDuration - 4],
    [1, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // Closing tape stamp over final frames
  const closingOpacity = interpolate(
    frame,
    [durationInFrames - 64, durationInFrames - 38],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const timecode = formatTimecode(frame, fps);
  const hudPadX = isVertical ? 52 : 76;
  const hudPadY = isVertical ? 66 : 42;
  const reticleSize = isVertical ? 300 : 280;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090a0c', overflow: 'hidden' }}>
      <BackgroundAudio audioTrack={audioTrack} />

      {/* 5 Slots with Crisp Punch-Zoom Transitions & Light Leaks */}
      {segments.map((seg) => (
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

            {/* Viewfinder Edge Scrims for Crisp HUD & Subtitle Legibility */}
            <AbsoluteFill
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,8,12,0.58) 0%, transparent 26%, transparent 62%, rgba(6,8,12,0.78) 100%)',
                pointerEvents: 'none',
              }}
            />

            <LightLeakTransition
              durationInFrames={seg.duration}
              entryFrames={9}
              exitFrames={5}
              hue={LEAK_HUES[seg.index % LEAK_HUES.length]}
              whiteFlash={seg.index > 0}
            />

            {/* Per-Clip Episode Caption above bottom timecode */}
            <div
              style={{
                position: 'absolute',
                left: hudPadX + 16,
                right: hudPadX + 16,
                bottom: isVertical ? 180 : 114,
                zIndex: 25,
              }}
            >
              <AnimatedCaption
                text={seg.slot.caption}
                eyebrow={`SCENE 0${seg.index + 1} · ${seg.slot.label}`}
                fontTheme={fontTheme}
                variant="slide-up"
                align="center"
                size={isVertical ? 40 : 34}
                color="#FAF8F0"
                accentColor="#FBBF24"
                delay={3}
                durationInFrames={seg.duration}
              />
            </div>
          </AbsoluteFill>
        </Sequence>
      ))}

      {/* Vintage CRT / Camcorder Scanline Sheen */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 1px, transparent 1px, transparent 4px)',
          opacity: 0.28,
          pointerEvents: 'none',
          zIndex: 28,
        }}
      />

      {/* Outer Viewfinder Corner Crop Marks */}
      <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 30 }}>
        {[
          { top: hudPadY - 14, left: hudPadX - 14, borderTop: true, borderLeft: true },
          { top: hudPadY - 14, right: hudPadX - 14, borderTop: true, borderRight: true },
          { bottom: hudPadY - 14, left: hudPadX - 14, borderBottom: true, borderLeft: true },
          { bottom: hudPadY - 14, right: hudPadX - 14, borderBottom: true, borderRight: true },
        ].map((corner, idx) => (
          <div
            key={`vf-crop-${idx}`}
            style={{
              position: 'absolute',
              top: corner.top,
              bottom: corner.bottom,
              left: corner.left,
              right: corner.right,
              width: 38,
              height: 38,
              borderTop: corner.borderTop
                ? '2.5px solid rgba(255, 252, 240, 0.72)'
                : 'none',
              borderBottom: corner.borderBottom
                ? '2.5px solid rgba(255, 252, 240, 0.72)'
                : 'none',
              borderLeft: corner.borderLeft
                ? '2.5px solid rgba(255, 252, 240, 0.72)'
                : 'none',
              borderRight: corner.borderRight
                ? '2.5px solid rgba(255, 252, 240, 0.72)'
                : 'none',
            }}
          />
        ))}
      </AbsoluteFill>

      {/* Top HUD Bar: Blinking REC ● + Episode Label + SP · HI-FI + Battery */}
      <div
        style={{
          position: 'absolute',
          top: hudPadY,
          left: hudPadX + 14,
          right: hudPadX + 14,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          fontFamily: '"JetBrains Mono", monospace',
          color: '#F8FAFC',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.88)',
          zIndex: 35,
        }}
      >
        {/* Left: Blinking REC ● + Episode Location */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: isVertical ? 16 : 14,
                height: isVertical ? 16 : 14,
                borderRadius: 9999,
                backgroundColor: '#EF4444',
                boxShadow: recOn ? '0 0 14px rgba(239, 68, 68, 0.95)' : 'none',
                opacity: recOn ? 1 : 0.2,
              }}
            />
            <span
              style={{
                fontSize: isVertical ? 26 : 22,
                fontWeight: 800,
                letterSpacing: '0.16em',
                color: '#FFFFFF',
              }}
            >
              REC
            </span>
            <span
              style={{
                fontSize: isVertical ? 17 : 15,
                fontWeight: 600,
                letterSpacing: '0.16em',
                color: 'rgba(255, 255, 255, 0.78)',
              }}
            >
              SP · HI-FI
            </span>
          </div>

          {location.trim() && (
            <div
              style={{
                fontSize: isVertical ? 16 : 14,
                letterSpacing: '0.2em',
                color: '#FDE68A',
                textTransform: 'uppercase',
              }}
            >
              {location}
            </div>
          )}
        </div>

        {/* Right: STEREO / Battery Gauge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span
            style={{
              padding: '3px 10px',
              border: '1.5px solid rgba(255, 255, 255, 0.75)',
              borderRadius: 4,
              fontSize: isVertical ? 16 : 14,
              fontWeight: 700,
              letterSpacing: '0.14em',
            }}
          >
            HI-FI
          </span>

          {/* Classic Segmented Camcorder Battery Icon */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                padding: 3,
                border: '2px solid rgba(255, 255, 255, 0.88)',
                borderRadius: 4,
              }}
            >
              {[0, 1, 2].map((bar) => (
                <div
                  key={`bat-${bar}`}
                  style={{
                    width: isVertical ? 10 : 8,
                    height: isVertical ? 16 : 13,
                    backgroundColor:
                      bar < 2 ? '#4ADE80' : 'rgba(74, 222, 128, 0.8)',
                    borderRadius: 1,
                  }}
                />
              ))}
            </div>
            <div
              style={{
                width: 4,
                height: isVertical ? 10 : 8,
                backgroundColor: 'rgba(255, 255, 255, 0.88)',
                borderRadius: '0 2px 2px 0',
              }}
            />
          </div>
        </div>
      </div>

      {/* Centered Autofocus Reticle Brackets & Crosshair */}
      <AbsoluteFill
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 31,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: reticleSize,
            height: isVertical ? reticleSize * 0.74 : reticleSize * 0.68,
            transform: `scale(${reticleScale})`,
            opacity: interpolate(titleCardOpacity, [0, 1], [0.74, 0.25]),
          }}
        >
          {[
            { top: 0, left: 0, bt: true, bl: true },
            { top: 0, right: 0, bt: true, br: true },
            { bottom: 0, left: 0, bb: true, bl: true },
            { bottom: 0, right: 0, bb: true, br: true },
          ].map((b, idx) => (
            <div
              key={`af-${idx}`}
              style={{
                position: 'absolute',
                top: b.top,
                bottom: b.bottom,
                left: b.left,
                right: b.right,
                width: 26,
                height: 26,
                borderTop: b.bt ? '2px solid rgba(255, 255, 255, 0.88)' : 'none',
                borderBottom: b.bb
                  ? '2px solid rgba(255, 255, 255, 0.88)'
                  : 'none',
                borderLeft: b.bl ? '2px solid rgba(255, 255, 255, 0.88)' : 'none',
                borderRight: b.br
                  ? '2px solid rgba(255, 255, 255, 0.88)'
                  : 'none',
              }}
            />
          ))}

          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 30,
              height: 1.5,
              backgroundColor: 'rgba(255, 255, 255, 0.7)',
              transform: 'translate(-50%, -50%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 1.5,
              height: 30,
              backgroundColor: 'rgba(255, 255, 255, 0.7)',
              transform: 'translate(-50%, -50%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 8,
              height: 8,
              borderRadius: 9999,
              border: '1.5px solid #4ADE80',
              transform: 'translate(-50%, -50%)',
            }}
          />
        </div>
      </AbsoluteFill>

      {/* Right-Side Optical Exposure Meter */}
      <div
        style={{
          position: 'absolute',
          right: hudPadX + 14,
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 14,
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 13,
          color: 'rgba(255, 255, 255, 0.62)',
          zIndex: 32,
          pointerEvents: 'none',
        }}
      >
        {['+2', '+1', '0', '-1', '-2'].map((mark) => (
          <div
            key={mark}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <span>{mark}</span>
            <div
              style={{
                width: mark === '0' ? 16 : 10,
                height: 2,
                backgroundColor:
                  mark === '0' ? '#FBBF24' : 'rgba(255, 255, 255, 0.55)',
              }}
            />
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            right: -10,
            top: '50%',
            width: 7,
            height: 7,
            borderRadius: 9999,
            backgroundColor: '#FBBF24',
            transform: `translateY(${exposureOffset}px)`,
            boxShadow: '0 0 8px rgba(251, 191, 36, 0.9)',
          }}
        />
      </div>

      {/* Bold Opening Episode Title Card over Slot 1 ("TODAY'S EPISODE") */}
      {hookTitle.trim() && titleCardOpacity > 0.02 && (
        <AbsoluteFill
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isVertical ? '0 64px' : '0 160px',
            opacity: titleCardOpacity,
            zIndex: 34,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              transform: `scale(${interpolate(introSpring, [0, 1], [0.88, 1])})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              padding: isVertical ? '34px 44px' : '26px 52px',
              borderRadius: 16,
              backgroundColor: 'rgba(10, 12, 16, 0.64)',
              border: '2px solid rgba(255, 252, 240, 0.42)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 24px 68px rgba(0, 0, 0, 0.62)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '6px 16px',
                borderRadius: 4,
                backgroundColor: '#EF4444',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: isVertical ? 18 : 15,
                fontWeight: 800,
                letterSpacing: '0.24em',
                color: '#FFFFFF',
                textTransform: 'uppercase',
              }}
            >
              <span>▶ PLAY</span>
              <span>·</span>
              <span>{location.trim() || 'EP. 14'}</span>
            </div>

            <div
              style={{
                fontFamily: font.displayFamily,
                fontSize: isVertical ? 76 : 64,
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                textAlign: 'center',
                lineHeight: 1.04,
                color: '#FFFDF7',
                textShadow: '0 8px 28px rgba(0, 0, 0, 0.72)',
              }}
            >
              {hookTitle}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Closing End-Of-Tape Stamp */}
      {closingLine.trim() && closingOpacity > 0.02 && (
        <div
          style={{
            position: 'absolute',
            top: isVertical ? 236 : 146,
            left: hudPadX + 16,
            right: hudPadX + 16,
            textAlign: 'center',
            opacity: closingOpacity,
            zIndex: 34,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 26px',
              backgroundColor: 'rgba(10, 12, 16, 0.72)',
              border: '1.5px solid rgba(251, 191, 36, 0.58)',
              borderRadius: 6,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: isVertical ? 26 : 22,
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#FDE68A',
            }}
          >
            <span>◀◀</span>
            <span>{closingLine}</span>
          </div>
        </div>
      )}

      {/* Bottom Live Ticking 00:00:XX:XX Timecode & Telemetry Strip */}
      <div
        style={{
          position: 'absolute',
          bottom: hudPadY,
          left: hudPadX + 14,
          right: hudPadX + 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          fontFamily: '"JetBrains Mono", monospace',
          color: '#F8FAFC',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)',
          zIndex: 35,
        }}
      >
        <div
          style={{
            fontSize: isVertical ? 25 : 22,
            fontWeight: 800,
            letterSpacing: '0.14em',
            color: '#FDE68A',
          }}
        >
          {timecode}
        </div>

        <div
          style={{
            fontSize: isVertical ? 19 : 17,
            fontWeight: 600,
            letterSpacing: '0.12em',
            color: 'rgba(255, 255, 255, 0.88)',
          }}
        >
          ISO 400 · f/2.8 · 30FPS
        </div>

        <div
          style={{
            fontSize: isVertical ? 18 : 16,
            letterSpacing: '0.16em',
            color: 'rgba(255, 255, 255, 0.72)',
          }}
        >
          CH {String(activeIndex + 1).padStart(2, '0')}/0{visibleSlots.length}
        </div>
      </div>

      <FilmGrainOverlay opacity={0.13} scratches flicker vignette={0.54} />
    </AbsoluteFill>
  );
};

export const retroViewfinderTemplate: VideoTemplate = {
  id: 'retro-viewfinder',
  compositionId: 'RetroViewfinder',
  name: 'Retro Viewfinder / "Today\'s Episode"',
  category: 'beat-sync',
  description:
    'Vintage camcorder & TV viewfinder HUD with blinking REC dot, live ticking 00:00:XX:XX timecode, SP · HI-FI & battery indicators, bold opening episode title card, and crisp punch-zoom transitions.',
  tags: ['Viewfinder HUD', 'Today\'s Episode', 'Punch Zoom'],
  accentGradient: 'linear-gradient(135deg, #111827 0%, #b91c1c 48%, #f59e0b 100%)',
  durationInFrames: 480,
  fps: 30,
  defaultAspectRatio: '9:16',
  defaultHookTitle: "TODAY'S EPISODE",
  defaultLocation: 'EP. 14 · WEEKEND VLOG',
  defaultClosingLine: 'END OF TAPE · REWIND',
  slots: [
    {
      id: 'rvf-1',
      label: 'Cold Open',
      acceptedType: 'both',
      durationInFrames: 96,
      caption: 'Rolling tape before the city wakes up',
      transition: 'zoom',
      placeholderScene: 'kyoto-dusk',
    },
    {
      id: 'rvf-2',
      label: 'Morning Drive',
      acceptedType: 'both',
      durationInFrames: 96,
      caption: 'Windows cracked open along the coastal stretch',
      transition: 'flash',
      placeholderScene: 'coastal-film',
    },
    {
      id: 'rvf-3',
      label: 'Coffee Stop',
      acceptedType: 'both',
      durationInFrames: 96,
      caption: 'Sunlit corner table and warm espresso',
      transition: 'zoom',
      placeholderScene: 'terracotta-morning',
    },
    {
      id: 'rvf-4',
      label: 'Pine Lookout',
      acceptedType: 'both',
      durationInFrames: 96,
      caption: 'Chasing low mist above the ridge',
      transition: 'flash',
      placeholderScene: 'nordic-pine',
    },
    {
      id: 'rvf-5',
      label: 'Golden Outro',
      acceptedType: 'both',
      durationInFrames: 96,
      caption: 'Last minutes left on tonight’s cassette',
      transition: 'zoom',
      placeholderScene: 'amalfi-sunset',
    },
  ],
  component: RetroViewfinderTemplate,
};
