import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Film, Layers, Search, Sparkles } from 'lucide-react';
import type { TemplateCategory, VideoTemplate } from '../templates/types';
import { CATEGORY_LABELS } from '../templates/types';

interface TemplateGalleryProps {
  templates: VideoTemplate[];
  activeTemplateId: string;
  onSelectTemplate: (templateId: string) => void;
}

const FILTER_CATEGORIES: Array<'all' | TemplateCategory> = [
  'all',
  'travel',
  'beat-sync',
  'storytelling',
  'collage',
  'quotes',
];

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  templates,
  activeTemplateId,
  onSelectTemplate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | TemplateCategory
  >('all');
  const [query, setQuery] = useState('');

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((tpl) => {
      const matchesCategory =
        selectedCategory === 'all' || tpl.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [templates, selectedCategory, query]);

  return (
    <aside className="w-[248px] lg:w-[290px] xl:w-[318px] shrink-0 border-r border-white/[0.08] bg-[#0D0F14] flex flex-col h-full overflow-hidden">
      {/* Header & Search */}
      <div className="p-3.5 border-b border-white/[0.08] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-300">
              Templates
            </h2>
          </div>
          <span className="text-[11px] font-mono text-zinc-500">
            {filteredTemplates.length} / {templates.length}
          </span>
        </div>

        {/* Search box */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates or style..."
            className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#141720] border border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-violet-500/60 transition-colors"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {FILTER_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-violet-500/20 text-violet-200 border border-violet-400/40 shadow-[0_0_12px_rgba(139,92,246,0.2)]'
                    : 'bg-white/[0.03] text-zinc-400 border border-white/[0.07] hover:text-zinc-200 hover:bg-white/[0.06]'
                }`}
              >
                {CATEGORY_LABELS[category]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Template Cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {filteredTemplates.map((template) => {
          const isActive = template.id === activeTemplateId;
          const durationSec = Math.round(
            template.durationInFrames / template.fps,
          );

          return (
            <motion.button
              key={template.id}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelectTemplate(template.id)}
              className={`w-full text-left rounded-xl p-2.5 border transition-all cursor-pointer group ${
                isActive
                  ? 'bg-[#171A25] border-violet-500/55 shadow-[0_0_0_1px_rgba(139,92,246,0.25),0_10px_28px_rgba(0,0,0,0.45)]'
                  : 'bg-[#12141C] border-white/[0.07] hover:bg-[#161923] hover:border-white/[0.15]'
              }`}
            >
              {/* Visual Motif Header Strip */}
              <div
                className="h-14 rounded-lg mb-2.5 relative overflow-hidden flex items-end justify-between p-2"
                style={{ background: template.accentGradient }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.14em] px-1.5 py-0.5 rounded bg-black/50 text-white/90 backdrop-blur-sm border border-white/15">
                  {CATEGORY_LABELS[template.category]}
                </span>
                <div className="relative z-10 flex items-center gap-2 text-[10px] font-mono text-white/90">
                  <span className="inline-flex items-center gap-1 bg-black/45 px-1.5 py-0.5 rounded backdrop-blur-sm">
                    <Clock className="w-2.5 h-2.5" />
                    {durationSec}s
                  </span>
                  <span className="inline-flex items-center gap-1 bg-black/45 px-1.5 py-0.5 rounded backdrop-blur-sm">
                    <Layers className="w-2.5 h-2.5" />
                    {template.slots.length}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex items-start justify-between gap-2">
                <h3
                  className={`text-[13px] font-semibold leading-snug ${
                    isActive
                      ? 'text-white'
                      : 'text-zinc-200 group-hover:text-white'
                  }`}
                >
                  {template.name}
                </h3>
                {isActive && (
                  <span className="shrink-0 h-2 w-2 rounded-full bg-violet-400 mt-1.5 shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
                )}
              </div>

              <p className="text-[11px] text-zinc-400 leading-relaxed mt-1 line-clamp-2">
                {template.description}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mt-2.5">
                {template.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.04] text-zinc-400 border border-white/[0.06]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.button>
          );
        })}

        {filteredTemplates.length === 0 && (
          <div className="py-12 text-center space-y-2">
            <Film className="w-6 h-6 text-zinc-600 mx-auto" />
            <p className="text-xs text-zinc-500">
              No templates match your search.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
