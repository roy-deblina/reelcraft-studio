import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import {
  Pause,
  Play,
  Repeat,
  SkipBack,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ASPECT_RATIO_DIMENSIONS,
  type AspectRatio,
  type TemplateRenderProps,
  type VideoTemplate,
} from '../templates/types';

interface PreviewStageProps {
  template: VideoTemplate;
  aspectRatio: AspectRatio;
  renderProps: TemplateRenderProps;
  playerRef: React.RefObject<PlayerRef | null>;
  currentFrame: number;
  onFrameChange: (frame: number) => void;
}

function formatTimecode(frame: number, fps: number): string {
  const totalSeconds = Math.max(0, frame) / fps;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const centis = Math.floor((totalSeconds - Math.floor(totalSeconds)) * 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

export const PreviewStage: React.FC<PreviewStageProps> = ({
  template,
  aspectRatio,
  renderProps,
  playerRef,
  currentFrame,
  onFrameChange,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const scrubberRef = useRef<HTMLDivElement>(null);

  const [viewportSize, setViewportSize] = useState({ width: 640, height: 640 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [loop, setLoop] = useState(true);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const dims = ASPECT_RATIO_DIMENSIONS[aspectRatio];

  // Observe available center stage space so player scales cleanly without overflow
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setViewportSize({
        width: Math.max(180, rect.width - 40),
        height: Math.max(180, rect.height - 32),
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Compute exact fitted player box keeping 9:16 or 16:9 ratio
  const fittedBox = useMemo(() => {
    const ratio = dims.width / dims.height;
    let w = viewportSize.width;
    let h = w / ratio;
    if (h > viewportSize.height) {
      h = viewportSize.height;
      w = h * ratio;
    }
    return {
      width: Math.floor(w),
      height: Math.floor(h),
    };
  }, [dims.width, dims.height, viewportSize]);

  // Attach Remotion Player event listeners and reset play state on template/aspect remount
  useEffect(() => {
    setIsPlaying(false);
    const player = playerRef.current;
    if (!player) return;

    const onFrameUpdate = (e: { detail: { frame: number } }) => {
      onFrameChange(e.detail.frame);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    player.addEventListener('frameupdate', onFrameUpdate);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);
    player.addEventListener('ended', onEnded);

    return () => {
      player.removeEventListener('frameupdate', onFrameUpdate);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
      player.removeEventListener('ended', onEnded);
    };
  }, [playerRef, template.id, aspectRatio, onFrameChange]);

  // Spacebar toggles play/pause when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        playerRef.current?.toggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playerRef]);

  const togglePlay = () => {
    playerRef.current?.toggle();
  };

  const restartPlayback = () => {
    playerRef.current?.seekTo(0);
    onFrameChange(0);
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!player) return;
    if (isMuted) {
      player.unmute();
      setIsMuted(false);
    } else {
      player.mute();
      setIsMuted(true);
    }
  };

  const seekByClientX = (clientX: number) => {
    const bar = scrubberRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const targetFrame = Math.round(pct * (template.durationInFrames - 1));
    playerRef.current?.seekTo(targetFrame);
    onFrameChange(targetFrame);
  };

  useEffect(() => {
    if (!isScrubbing) return;
    const onMove = (e: MouseEvent) => seekByClientX(e.clientX);
    const onUp = () => setIsScrubbing(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  });

  // Compute segment tick positions along scrubber for visual slot cues
  const slotTicks = useMemo(() => {
    const count = renderProps.slots.length;
    if (count <= 1) return [];
    const step = 100 / count;
    return Array.from({ length: count - 1 }, (_, i) => (i + 1) * step);
  }, [renderProps.slots.length]);

  const progressPct =
    template.durationInFrames > 1
      ? (currentFrame / (template.durationInFrames - 1)) * 100
      : 0;

  return (
    <main className="flex-1 min-w-0 flex flex-col h-full studio-stage-grid relative overflow-hidden">
      {/* Subtle top canvas metadata bar */}
      <div className="h-9 px-4 flex items-center justify-between gap-2 text-[11px] text-zinc-500 border-b border-white/[0.05] bg-[#0B0C0F]/60 backdrop-blur-md shrink-0 whitespace-nowrap overflow-hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span className="text-zinc-300 font-medium">Live Preview</span>
          </span>
          <span className="font-mono shrink-0">
            {dims.width}×{dims.height}
          </span>
          <span className="font-mono shrink-0 hidden lg:inline">{template.fps} FPS</span>
        </div>
        <div className="flex items-center gap-2.5 font-mono shrink-0">
          <span>
            {String(currentFrame).padStart(3, '0')}/{template.durationInFrames}f
          </span>
          <span className="hidden xl:inline text-zinc-600">
            Space to play/pause
          </span>
        </div>
      </div>

      {/* Centered Remotion Player Canvas */}
      <div
        ref={viewportRef}
        className="flex-1 min-h-0 flex items-center justify-center p-4"
      >
        <div
          className="relative rounded-2xl p-[1px] bg-gradient-to-b from-white/[0.16] via-white/[0.06] to-white/[0.04] shadow-[0_28px_80px_rgba(0,0,0,0.72),0_0_60px_rgba(124,92,255,0.12)] transition-all duration-200"
          style={{
            width: fittedBox.width + 2,
            height: fittedBox.height + 2,
          }}
        >
          <div className="w-full h-full rounded-[15px] overflow-hidden bg-black">
            <Player
              key={`${template.id}-${aspectRatio}`}
              ref={playerRef}
              component={template.component}
              inputProps={renderProps}
              durationInFrames={template.durationInFrames}
              compositionWidth={dims.width}
              compositionHeight={dims.height}
              fps={template.fps}
              loop={loop}
              clickToPlay
              controls={false}
              initiallyMuted={isMuted}
              style={{
                width: fittedBox.width,
                height: fittedBox.height,
              }}
            />
          </div>
        </div>
      </div>

      {/* Studio Transport & Timeline Scrubber Bar */}
      <div className="shrink-0 border-t border-white/[0.08] bg-[#0E1016]/95 backdrop-blur-xl px-5 py-3 space-y-2.5">
        {/* Interactive Timeline Scrubber */}
        <div
          ref={scrubberRef}
          onMouseDown={(e) => {
            setIsScrubbing(true);
            seekByClientX(e.clientX);
          }}
          className="relative h-6 flex items-center cursor-pointer group select-none"
        >
          {/* Track */}
          <div className="w-full h-1.5 rounded-full bg-white/[0.1] overflow-hidden relative">
            {/* Filled progress */}
            <div
              className="h-full bg-gradient-to-r from-violet-500 via-indigo-400 to-amber-300 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
            {/* Slot segment dividers */}
            {slotTicks.map((pct) => (
              <div
                key={pct}
                className="absolute top-0 bottom-0 w-px bg-black/60"
                style={{ left: `${pct}%` }}
              />
            ))}
          </div>

          {/* Playhead Handle */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-white border-2 border-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.9)] transition-transform group-hover:scale-125"
            style={{ left: `${progressPct}%` }}
          />
        </div>

        {/* Transport Controls Row */}
        <div className="flex items-center justify-between gap-2">
          {/* Left: Timecode */}
          <div className="flex items-center gap-1.5 font-mono text-[11px] sm:text-xs whitespace-nowrap shrink-0">
            <span className="text-zinc-100 font-medium">
              {formatTimecode(currentFrame, template.fps)}
            </span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-500">
              {formatTimecode(template.durationInFrames, template.fps)}
            </span>
          </div>

          {/* Center: Play / Pause / Restart */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={restartPlayback}
              className="h-8 w-8 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
              title="Jump to start"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              className="h-9 w-11 rounded-xl bg-white text-[#0B0C0F] hover:bg-zinc-100 flex items-center justify-center shadow-[0_4px_20px_rgba(255,255,255,0.2)] transition-transform active:scale-95 cursor-pointer"
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLoop((v) => !v)}
              className={`h-8 w-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                loop
                  ? 'border-violet-500/40 bg-violet-500/15 text-violet-300'
                  : 'border-white/[0.08] bg-white/[0.03] text-zinc-500 hover:text-zinc-300'
              }`}
              title={loop ? 'Loop enabled' : 'Loop disabled'}
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right: Mute + Audio Badge */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            {renderProps.audioTrack.name && (
              <span className="hidden md:inline-block max-w-[110px] truncate text-[11px] text-violet-300/90 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full">
                {renderProps.audioTrack.name}
              </span>
            )}
            <button
              type="button"
              onClick={toggleMute}
              className={`h-8 w-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                isMuted
                  ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                  : 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] text-zinc-300'
              }`}
              title={isMuted ? 'Unmute preview' : 'Mute preview'}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
