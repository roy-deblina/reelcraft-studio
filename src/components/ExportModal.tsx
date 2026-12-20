import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Cpu,
  Download,
  FileJson,
  Film,
  Terminal,
  X,
} from 'lucide-react';
import type {
  AspectRatio,
  TemplateRenderProps,
  VideoTemplate,
} from '../templates/types';
import {
  buildLocalExportCommand,
  buildSerializableRenderProps,
  type ExportFps,
  type ExportQuality,
  type ExportResolution,
} from '../../server/export-info';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  template: VideoTemplate;
  aspectRatio: AspectRatio;
  renderProps: TemplateRenderProps;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  template,
  aspectRatio,
  renderProps,
}) => {
  const [resolution, setResolution] = useState<ExportResolution>('1080p');
  const [fps, setFps] = useState<ExportFps>(30);
  const [quality, setQuality] = useState<ExportQuality>('high');
  const [includePropsFlag, setIncludePropsFlag] = useState(true);
  const [copied, setCopied] = useState(false);

  const exportBundle = useMemo(
    () =>
      buildLocalExportCommand({
        compositionId: template.compositionId,
        templateSlug: template.id,
        aspectRatio,
        resolution,
        fps,
        quality,
        propsFilePath: includePropsFlag ? 'render-props.json' : undefined,
      }),
    [
      template.compositionId,
      template.id,
      aspectRatio,
      resolution,
      fps,
      quality,
      includePropsFlag,
    ],
  );

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(exportBundle.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const downloadPropsJson = () => {
    const payload = buildSerializableRenderProps(renderProps);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'render-props.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-[#10131B] border border-white/[0.12] shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center">
                  <Film className="w-4 h-4 text-violet-300" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Export Video — {template.name}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Hardware-accelerated local MP4 render via Remotion CLI
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="h-8 w-8 rounded-lg hover:bg-white/[0.08] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Apple Silicon Callout */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-violet-500/12 via-indigo-500/10 to-emerald-500/10 border border-violet-500/25 flex items-start gap-3">
                <Cpu className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-300 leading-relaxed">
                  <span className="font-semibold text-white">
                    Apple Silicon Optimized:
                  </span>{' '}
                  Configured with{' '}
                  <code className="font-mono text-violet-200 bg-black/40 px-1.5 py-0.5 rounded">
                    --codec=h264 --concurrency=auto
                  </code>{' '}
                  for rapid multi-core + hardware-accelerated encoding on M-series
                  Macs (including M5 Max).
                </div>
              </div>

              {/* Export Settings Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Resolution */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Resolution
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['1080p', '4k'] as const).map((res) => (
                      <button
                        key={res}
                        type="button"
                        onClick={() => setResolution(res)}
                        className={`py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          resolution === res
                            ? 'bg-violet-500/20 border-violet-400/50 text-white'
                            : 'bg-[#151822] border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {res.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500">
                    {exportBundle.dimensions.width}×
                    {exportBundle.dimensions.height} ({aspectRatio})
                  </div>
                </div>

                {/* Frame Rate */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Frame Rate
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([30, 60] as const).map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setFps(rate)}
                        className={`py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          fps === rate
                            ? 'bg-violet-500/20 border-violet-400/50 text-white'
                            : 'bg-[#151822] border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {rate} fps
                      </button>
                    ))}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500">
                    {template.durationInFrames} frames total
                  </div>
                </div>

                {/* Encoding Profile */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Codec / Quality
                  </span>
                  <select
                    value={quality}
                    onChange={(e) =>
                      setQuality(e.target.value as ExportQuality)
                    }
                    className="w-full h-[34px] px-2.5 rounded-lg bg-[#151822] border border-white/[0.08] text-xs text-zinc-100 focus:outline-none focus:border-violet-500/60"
                  >
                    <option value="high">H.264 High (CRF 16)</option>
                    <option value="balanced">H.264 Balanced (CRF 21)</option>
                    <option value="prores">Apple ProRes 422 HQ</option>
                  </select>
                  <div className="text-[10px] font-mono text-zinc-500 truncate">
                    {exportBundle.outputFile}
                  </div>
                </div>
              </div>

              {/* Props toggle + JSON download */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#141721] border border-white/[0.07]">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={includePropsFlag}
                    onChange={(e) => setIncludePropsFlag(e.target.checked)}
                    className="rounded accent-violet-500"
                  />
                  <span>
                    Include{' '}
                    <code className="font-mono text-zinc-200">
                      --props=render-props.json
                    </code>{' '}
                    with your edits
                  </span>
                </label>

                <button
                  type="button"
                  onClick={downloadPropsJson}
                  className="h-8 px-3 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.09] text-xs font-medium text-zinc-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5 text-amber-300" />
                  Download render-props.json
                </button>
              </div>

              {/* CLI Render Command Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-violet-400" />
                    Local Render Command
                  </span>
                  <button
                    type="button"
                    onClick={copyCommand}
                    className="h-7 px-2.5 rounded-md bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/35 text-xs font-medium text-violet-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Command
                      </>
                    )}
                  </button>
                </div>

                <pre className="p-3.5 rounded-xl bg-[#090A0E] border border-white/[0.09] font-mono text-[11.5px] text-emerald-300 overflow-x-auto whitespace-pre-wrap break-all leading-relaxed">
                  {exportBundle.command}
                </pre>
              </div>

              {/* Local Render Notes */}
              <ul className="space-y-1.5 text-[11px] text-zinc-400 list-disc pl-4 leading-relaxed">
                {exportBundle.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-white/[0.08] bg-[#0C0E14] flex items-center justify-between">
              <span className="text-[11px] text-zinc-500 font-mono">
                Composition ID: {template.compositionId}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-8 px-3.5 rounded-lg border border-white/[0.09] text-xs font-medium text-zinc-300 hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={copyCommand}
                  className="h-8 px-4 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {copied ? 'Command Copied!' : 'Copy CLI Command'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
