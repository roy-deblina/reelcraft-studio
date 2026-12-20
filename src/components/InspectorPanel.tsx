import React, { useRef, useState } from 'react';
import {
  Film,
  Image as ImageIcon,
  Layers,
  MapPin,
  Maximize2,
  Music,
  Palette,
  Play,
  RefreshCw,
  Trash2,
  Type,
  Upload,
  Volume2,
} from 'lucide-react';
import type {
  AudioTrack,
  ColorPreset,
  FontTheme,
  MediaFitMode,
  MediaSlot,
  TemplateRenderProps,
  VideoTemplate,
} from '../templates/types';
import {
  COLOR_PRESETS,
  FONT_THEMES,
  getPlaceholderPalette,
} from '../templates/styles';

type InspectorTab = 'media' | 'text' | 'style' | 'audio';

interface InspectorPanelProps {
  template: VideoTemplate;
  renderProps: TemplateRenderProps;
  onUpdateSlotMedia: (
    slotId: string,
    url: string | undefined,
    mediaType?: 'image' | 'video',
  ) => void;
  onUpdateSlotCaption: (slotId: string, caption: string) => void;
  onUpdateTextFields: (
    patch: Partial<
      Pick<
        TemplateRenderProps,
        | 'hookTitle'
        | 'location'
        | 'routeDestination'
        | 'destinationWord'
        | 'closingLine'
      >
    >,
  ) => void;
  onUpdateStyle: (
    patch: Partial<
      Pick<TemplateRenderProps, 'colorPreset' | 'fontTheme' | 'mediaFit'>
    >,
  ) => void;
  onUpdateAudio: (audioTrack: AudioTrack) => void;
  onSeekToSlot: (slotIndex: number) => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  template,
  renderProps,
  onUpdateSlotMedia,
  onUpdateSlotCaption,
  onUpdateTextFields,
  onUpdateStyle,
  onUpdateAudio,
  onSeekToSlot,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('media');
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const [dragOverAudio, setDragOverAudio] = useState(false);

  const uploadedCount = renderProps.slots.filter((s) => Boolean(s.url)).length;
  const isMapTemplate = template.id === 'map-route-travel-opener';
  const isStackedLetters = template.id === 'stacked-letters';

  const handleMediaFile = (slotId: string, file: File) => {
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) return;

    const existing = renderProps.slots.find((s) => s.id === slotId);
    if (existing?.url && existing.url.startsWith('blob:')) {
      URL.revokeObjectURL(existing.url);
    }

    const objectUrl = URL.createObjectURL(file);
    onUpdateSlotMedia(slotId, objectUrl, isVideo ? 'video' : 'image');
  };

  const handleRemoveMedia = (slot: MediaSlot) => {
    if (slot.url && slot.url.startsWith('blob:')) {
      URL.revokeObjectURL(slot.url);
    }
    onUpdateSlotMedia(slot.id, undefined, undefined);
  };

  const handleAudioFile = (file: File) => {
    if (
      !file.type.startsWith('audio/') &&
      !/\.(mp3|wav|m4a|aac|ogg)$/i.test(file.name)
    ) {
      return;
    }
    if (
      renderProps.audioTrack.url &&
      renderProps.audioTrack.url.startsWith('blob:')
    ) {
      URL.revokeObjectURL(renderProps.audioTrack.url);
    }
    const url = URL.createObjectURL(file);
    onUpdateAudio({
      url,
      name: file.name,
      volume: renderProps.audioTrack.volume,
    });
  };

  const handleRemoveAudio = () => {
    if (
      renderProps.audioTrack.url &&
      renderProps.audioTrack.url.startsWith('blob:')
    ) {
      URL.revokeObjectURL(renderProps.audioTrack.url);
    }
    onUpdateAudio({
      url: undefined,
      name: undefined,
      volume: renderProps.audioTrack.volume,
    });
  };

  const tabs: Array<{
    id: InspectorTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string;
  }> = [
    {
      id: 'media',
      label: 'Media',
      icon: Layers,
      badge: `${uploadedCount}/${renderProps.slots.length}`,
    },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'style', label: 'Style', icon: Palette },
    {
      id: 'audio',
      label: 'Audio',
      icon: Music,
      badge: renderProps.audioTrack.url ? 'ON' : undefined,
    },
  ];

  return (
    <aside className="w-[296px] lg:w-[336px] xl:w-[372px] shrink-0 border-l border-white/[0.08] bg-[#0D0F14] flex flex-col h-full overflow-hidden">
      {/* Segmented Inspector Tabs */}
      <div className="p-2.5 border-b border-white/[0.08] bg-[#0F1117]">
        <div className="grid grid-cols-4 gap-1 bg-[#141720] p-1 rounded-xl border border-white/[0.06]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer relative ${
                  active
                    ? 'bg-violet-500/20 text-white border border-violet-400/35 shadow-[0_0_16px_rgba(124,92,255,0.2)]'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`absolute top-1 right-1 text-[9px] font-mono px-1 rounded ${
                      active
                        ? 'bg-violet-400/25 text-violet-200'
                        : 'bg-white/[0.06] text-zinc-400'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* ================= MEDIA TAB ================= */}
        {activeTab === 'media' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-300">
                  Media Slots ({renderProps.slots.length})
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Drag & drop local photos or videos onto any slot.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {renderProps.slots.map((slot, index) => (
                <MediaSlotCard
                  key={slot.id}
                  slot={slot}
                  index={index}
                  fps={template.fps}
                  isDragOver={dragOverSlotId === slot.id}
                  onDragEnter={() => setDragOverSlotId(slot.id)}
                  onDragLeave={() => setDragOverSlotId(null)}
                  onDropFile={(file) => {
                    setDragOverSlotId(null);
                    handleMediaFile(slot.id, file);
                  }}
                  onPickFile={(file) => handleMediaFile(slot.id, file)}
                  onRemove={() => handleRemoveMedia(slot)}
                  onSeek={() => onSeekToSlot(index)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ================= TEXT TAB ================= */}
        {activeTab === 'text' && (
          <div className="space-y-5">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-300">
                Global Story Copy
              </h3>

              <label className="block space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-400">
                  Hook Title
                </span>
                <input
                  type="text"
                  value={renderProps.hookTitle}
                  onChange={(e) =>
                    onUpdateTextFields({ hookTitle: e.target.value })
                  }
                  placeholder="Enter opening headline..."
                  className="w-full h-9 px-3 rounded-lg bg-[#141720] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/60"
                />
              </label>

              {isStackedLetters && (
                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-violet-300">
                      Destination Word (4–8 letters)
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">
                      {(renderProps.destinationWord ?? 'LADAKH').replace(/\s+/g, '').slice(0, 8).length} strips
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={8}
                    value={renderProps.destinationWord ?? 'LADAKH'}
                    onChange={(e) =>
                      onUpdateTextFields({
                        destinationWord: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="LADAKH"
                    className="w-full h-9 px-3 rounded-lg bg-[#141720] border border-violet-500/40 text-xs font-mono tracking-[0.2em] uppercase text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-400"
                  />
                </label>
              )}

              {isMapTemplate ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-sky-400" />
                      Origin City
                    </span>
                    <input
                      type="text"
                      value={renderProps.location}
                      onChange={(e) =>
                        onUpdateTextFields({ location: e.target.value })
                      }
                      placeholder="SAN FRANCISCO"
                      className="w-full h-9 px-3 rounded-lg bg-[#141720] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/60"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-400" />
                      Destination
                    </span>
                    <input
                      type="text"
                      value={renderProps.routeDestination ?? ''}
                      onChange={(e) =>
                        onUpdateTextFields({
                          routeDestination: e.target.value,
                        })
                      }
                      placeholder="KYOTO, JAPAN"
                      className="w-full h-9 px-3 rounded-lg bg-[#141720] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/60"
                    />
                  </label>
                </div>
              ) : (
                <label className="block space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-violet-400" />
                    Location / Topic Badge
                  </span>
                  <input
                    type="text"
                    value={renderProps.location}
                    onChange={(e) =>
                      onUpdateTextFields({ location: e.target.value })
                    }
                    placeholder="e.g. AMALFI · 40.63°N"
                    className="w-full h-9 px-3 rounded-lg bg-[#141720] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/60"
                  />
                </label>
              )}

              <label className="block space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-400">
                  Closing Line / Watermark
                </span>
                <input
                  type="text"
                  value={renderProps.closingLine}
                  onChange={(e) =>
                    onUpdateTextFields({ closingLine: e.target.value })
                  }
                  placeholder="Final poetic line or @handle..."
                  className="w-full h-9 px-3 rounded-lg bg-[#141720] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/60"
                />
              </label>
            </div>

            <div className="h-px bg-white/[0.07]" />

            {/* Per-Slide Captions / Reflections */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-300">
                  Slide Captions & Reflections
                </h3>
                <span className="text-[10px] text-zinc-500">
                  Click play to preview slide
                </span>
              </div>

              <div className="space-y-2.5">
                {renderProps.slots.map((slot, index) => (
                  <div
                    key={slot.id}
                    className="p-2.5 rounded-xl bg-[#131620] border border-white/[0.07] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-medium text-zinc-300">
                        {String(index + 1).padStart(2, '0')} · {slot.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSeekToSlot(index)}
                        className="text-[10px] text-violet-300 hover:text-violet-200 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-violet-500/10 hover:bg-violet-500/20 transition-colors cursor-pointer"
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                        Jump
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={slot.caption}
                      onChange={(e) =>
                        onUpdateSlotCaption(slot.id, e.target.value)
                      }
                      placeholder="Caption or reflection for this frame..."
                      className="w-full px-2.5 py-2 rounded-lg bg-[#0D0F14] border border-white/[0.08] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500/60 resize-none leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= STYLE TAB ================= */}
        {activeTab === 'style' && (
          <div className="space-y-6">
            {/* Color Filter Presets */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-300">
                Color Filter Preset
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(COLOR_PRESETS) as ColorPreset[]).map((key) => {
                  const preset = COLOR_PRESETS[key];
                  const active = renderProps.colorPreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onUpdateStyle({ colorPreset: key })}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-violet-500/15 border-violet-400/50 text-white shadow-[0_0_16px_rgba(139,92,246,0.18)]'
                          : 'bg-[#131620] border-white/[0.07] text-zinc-300 hover:border-white/[0.18]'
                      }`}
                    >
                      <span
                        className="h-7 w-7 rounded-lg shrink-0 border border-white/15"
                        style={{ background: preset.swatch }}
                      />
                      <span className="text-xs font-medium leading-tight">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-white/[0.07]" />

            {/* Font Style Toggle */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-300">
                Typography Theme
              </h3>
              <div className="space-y-2">
                {(Object.keys(FONT_THEMES) as FontTheme[]).map((key) => {
                  const theme = FONT_THEMES[key];
                  const active = renderProps.fontTheme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onUpdateStyle({ fontTheme: key })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        active
                          ? 'bg-violet-500/15 border-violet-400/50 text-white'
                          : 'bg-[#131620] border-white/[0.07] text-zinc-300 hover:border-white/[0.18]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold">
                          {theme.label}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {key === 'editorial-serif'
                            ? 'Playfair Display & Cormorant'
                            : key === 'modern-sans'
                              ? 'Plus Jakarta Sans & Inter'
                              : 'Caveat Script & Clean Accents'}
                        </div>
                      </div>
                      <span
                        className="text-2xl text-zinc-100"
                        style={{ fontFamily: theme.displayFamily }}
                      >
                        {theme.sample}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-white/[0.07]" />

            {/* Landscape Media Fit Toggle */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-violet-400" />
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-300">
                  Landscape Media Fit
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {(
                  [
                    {
                      id: 'cover' as MediaFitMode,
                      title: 'Smart Fill / Crop',
                      desc: 'Edge-to-edge cinematic crop filling the entire canvas.',
                    },
                    {
                      id: 'contain-blur' as MediaFitMode,
                      title: 'Fit with Blurred Background',
                      desc: 'Preserves full horizontal frame over an ambient blurred backdrop.',
                    },
                  ] as const
                ).map((option) => {
                  const active = renderProps.mediaFit === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onUpdateStyle({ mediaFit: option.id })}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-violet-500/15 border-violet-400/50 text-white'
                          : 'bg-[#131620] border-white/[0.07] text-zinc-300 hover:border-white/[0.18]'
                      }`}
                    >
                      <div className="text-xs font-semibold">
                        {option.title}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                        {option.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= AUDIO TAB ================= */}
        {activeTab === 'audio' && (
          <AudioTrackSection
            audioTrack={renderProps.audioTrack}
            isDragOver={dragOverAudio}
            onDragEnter={() => setDragOverAudio(true)}
            onDragLeave={() => setDragOverAudio(false)}
            onDropFile={(file) => {
              setDragOverAudio(false);
              handleAudioFile(file);
            }}
            onPickFile={handleAudioFile}
            onRemove={handleRemoveAudio}
            onChangeVolume={(volume) =>
              onUpdateAudio({ ...renderProps.audioTrack, volume })
            }
          />
        )}
      </div>
    </aside>
  );
};

interface MediaSlotCardProps {
  slot: MediaSlot;
  index: number;
  fps: number;
  isDragOver: boolean;
  onDragEnter: () => void;
  onDragLeave: () => void;
  onDropFile: (file: File) => void;
  onPickFile: (file: File) => void;
  onRemove: () => void;
  onSeek: () => void;
}

const MediaSlotCard: React.FC<MediaSlotCardProps> = ({
  slot,
  index,
  fps,
  isDragOver,
  onDragEnter,
  onDragLeave,
  onDropFile,
  onPickFile,
  onRemove,
  onSeek,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const palette = getPlaceholderPalette(slot.placeholderScene);
  const durationSec = (slot.durationInFrames / fps).toFixed(1);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        onDragEnter();
      }}
      onDragLeave={onDragLeave}
      onDrop={(e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file) onDropFile(file);
        else onDragLeave();
      }}
      className={`rounded-xl p-2.5 border transition-all ${
        isDragOver
          ? 'bg-violet-500/15 border-violet-400 border-dashed'
          : 'bg-[#131620] border-white/[0.07] hover:border-white/[0.15]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPickFile(file);
          e.target.value = '';
        }}
      />

      <div className="flex items-center gap-3">
        {/* Thumbnail Preview */}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="relative h-14 w-14 rounded-lg overflow-hidden shrink-0 border border-white/10 group cursor-pointer bg-black"
          title="Click to upload or replace media"
        >
          {slot.url ? (
            slot.mediaType === 'video' ? (
              <video
                src={slot.url}
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={slot.url}
                alt={slot.label}
                className="h-full w-full object-cover"
              />
            )
          ) : (
            <div
              className="h-full w-full relative flex flex-col items-center justify-center"
              style={{ background: palette.sky }}
            >
              <img
                src={palette.thumbUrl}
                alt={palette.name}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          )}

          <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <Upload className="w-4 h-4 text-white" />
          </div>
        </button>

        {/* Slot Info & Actions */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-semibold text-zinc-100 truncate">
              {String(index + 1).padStart(2, '0')} · {slot.label}
            </span>
            <span className="text-[10px] font-mono text-zinc-500 shrink-0">
              {durationSec}s
            </span>
          </div>

          <div className="flex items-center gap-1.5 mt-1">
            {slot.url ? (
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded">
                {slot.mediaType === 'video' ? (
                  <Film className="w-2.5 h-2.5" />
                ) : (
                  <ImageIcon className="w-2.5 h-2.5" />
                )}
                {slot.mediaType === 'video' ? 'Video loaded' : 'Photo loaded'}
              </span>
            ) : (
              <span className="text-[10px] text-zinc-500 truncate">
                Sample: {palette.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 mt-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="h-6 px-2 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-medium text-zinc-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-2.5 h-2.5" />
              {slot.url ? 'Replace' : 'Upload'}
            </button>

            {slot.url && (
              <button
                type="button"
                onClick={onRemove}
                className="h-6 px-2 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-[11px] font-medium text-rose-300 inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-2.5 h-2.5" />
                Remove
              </button>
            )}

            <button
              type="button"
              onClick={onSeek}
              className="h-6 px-2 rounded-md bg-violet-500/10 hover:bg-violet-500/20 text-[11px] font-medium text-violet-300 inline-flex items-center gap-1 ml-auto transition-colors cursor-pointer"
              title="Jump preview playhead to this slot"
            >
              <Play className="w-2.5 h-2.5 fill-current" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface AudioTrackSectionProps {
  audioTrack: AudioTrack;
  isDragOver: boolean;
  onDragEnter: () => void;
  onDragLeave: () => void;
  onDropFile: (file: File) => void;
  onPickFile: (file: File) => void;
  onRemove: () => void;
  onChangeVolume: (volume: number) => void;
}

const AudioTrackSection: React.FC<AudioTrackSectionProps> = ({
  audioTrack,
  isDragOver,
  onDragEnter,
  onDragLeave,
  onDropFile,
  onPickFile,
  onRemove,
  onChangeVolume,
}) => {
  const audioInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-300">
          Background Music
        </h3>
        <p className="text-[11px] text-zinc-500 mt-0.5">
          Add a local MP3 or WAV soundtrack to preview synced with your reel.
        </p>
      </div>

      <input
        ref={audioInputRef}
        type="file"
        accept="audio/mpeg,audio/wav,audio/mp4,audio/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPickFile(file);
          e.target.value = '';
        }}
      />

      {/* Dropzone */}
      <div
        onClick={() => audioInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          onDragEnter();
        }}
        onDragLeave={onDragLeave}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) onDropFile(file);
          else onDragLeave();
        }}
        className={`rounded-xl border border-dashed p-6 text-center cursor-pointer transition-all space-y-2 ${
          isDragOver
            ? 'border-violet-400 bg-violet-500/15'
            : 'border-white/[0.15] bg-[#131620] hover:border-violet-400/50 hover:bg-[#171B27]'
        }`}
      >
        <div className="h-10 w-10 rounded-full bg-violet-500/15 border border-violet-500/30 mx-auto flex items-center justify-center">
          <Music className="w-5 h-5 text-violet-300" />
        </div>
        <div className="text-xs font-medium text-zinc-200">
          {audioTrack.url
            ? 'Drop or click to swap audio track'
            : 'Drop MP3 / WAV here or browse'}
        </div>
        <div className="text-[11px] text-zinc-500">
          Plays locally inside your browser — never uploaded
        </div>
      </div>

      {/* Active Track Pill */}
      {audioTrack.url && (
        <div className="p-3 rounded-xl bg-[#141824] border border-violet-500/30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-violet-500/20 flex items-center justify-center shrink-0">
              <Music className="w-4 h-4 text-violet-300" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-zinc-100 truncate">
                {audioTrack.name || 'Custom Audio Track'}
              </div>
              <div className="text-[10px] text-emerald-400">
                Active in timeline preview
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRemove}
            className="h-7 w-7 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            title="Remove audio track"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Volume Slider */}
      <div className="p-3.5 rounded-xl bg-[#131620] border border-white/[0.07] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-violet-400" />
            Track Volume
          </span>
          <span className="text-xs font-mono text-zinc-300">
            {Math.round(audioTrack.volume * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={audioTrack.volume}
          onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
          className="w-full studio-slider"
        />
      </div>
    </div>
  );
};
