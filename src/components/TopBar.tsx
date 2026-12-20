import React from 'react';
import {
  Clapperboard,
  Download,
  LogOut,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { AspectRatio, VideoTemplate } from '../templates/types';
import { CATEGORY_LABELS } from '../templates/types';
import { useAuth } from '../auth';

interface TopBarProps {
  activeTemplate: VideoTemplate;
  aspectRatio: AspectRatio;
  onChangeAspectRatio: (ratio: AspectRatio) => void;
  onResetTemplate: () => void;
  onOpenExport: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTemplate,
  aspectRatio,
  onChangeAspectRatio,
  onResetTemplate,
  onOpenExport,
}) => {
  const { user, signOut } = useAuth();
  const durationSeconds = Math.round(
    activeTemplate.durationInFrames / activeTemplate.fps,
  );

  return (
    <header className="h-14 shrink-0 border-b border-white/[0.08] bg-[#0E1015]/95 backdrop-blur-xl px-4 flex items-center justify-between gap-4 z-30">
      {/* Brand + Active Template Pill */}
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500 via-indigo-500 to-amber-400 p-[1px] shadow-[0_0_20px_rgba(124,92,255,0.42)]">
            <div className="h-full w-full rounded-[7px] bg-[#0E1015] flex items-center justify-center">
              <Clapperboard className="w-4 h-4 text-violet-300" />
            </div>
          </div>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold tracking-tight text-white flex items-center gap-1.5">
              ReelCraft Studio
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/25">
                LOCAL
              </span>
            </div>
            <div className="text-[11px] text-zinc-500">
              Instant Video Templates
            </div>
          </div>
        </div>

        <div className="h-5 w-px bg-white/[0.08] hidden sm:block" />

        <div className="hidden md:flex items-center gap-2.5 min-w-0">
          <span className="text-[13px] font-medium text-zinc-100 truncate">
            {activeTemplate.name}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.05] text-zinc-400 border border-white/[0.08] shrink-0">
            {CATEGORY_LABELS[activeTemplate.category]}
          </span>
          <span className="text-[11px] font-mono text-zinc-500 shrink-0">
            ~{durationSeconds}s · {activeTemplate.fps}fps
          </span>
        </div>
      </div>

      {/* Aspect Ratio Switcher */}
      <div className="flex items-center bg-[#151821] p-1 rounded-lg border border-white/[0.08]">
        <button
          type="button"
          onClick={() => onChangeAspectRatio('9:16')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
            aspectRatio === '9:16'
              ? 'bg-violet-500/20 text-white border border-violet-400/35 shadow-[0_0_16px_rgba(124,92,255,0.25)]'
              : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
          }`}
          title="1080×1920 Vertical Reels / Shorts"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>9:16 Reels/Shorts</span>
          <span className="hidden lg:inline text-[10px] font-mono opacity-60">
            1080×1920
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChangeAspectRatio('16:9')}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
            aspectRatio === '16:9'
              ? 'bg-violet-500/20 text-white border border-violet-400/35 shadow-[0_0_16px_rgba(124,92,255,0.25)]'
              : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
          }`}
          title="1920×1080 Landscape YouTube"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>16:9 YouTube</span>
          <span className="hidden lg:inline text-[10px] font-mono opacity-60">
            1920×1080
          </span>
        </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onResetTemplate}
          className="h-8 px-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-zinc-400 hover:text-zinc-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Reset current template text and media to defaults"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="h-8 px-3.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white text-xs font-semibold flex items-center gap-1.5 shadow-[0_0_24px_rgba(124,92,255,0.42)] border border-violet-400/30 transition-all cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Video</span>
          <Sparkles className="w-3 h-3 text-violet-200 hidden sm:inline" />
        </button>

        {user && (
          <>
            <div className="h-5 w-px bg-white/[0.08] hidden sm:block" />
            <button
              type="button"
              onClick={() => {
                void signOut();
              }}
              className="h-8 px-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-rose-500/15 hover:border-rose-500/35 text-zinc-400 hover:text-rose-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title={`Signed in as ${user.displayName} (${user.username}) — Sign out`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Logout</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};
