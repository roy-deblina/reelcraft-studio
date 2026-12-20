import type React from 'react';

export type AspectRatio = '9:16' | '16:9';

export type TemplateCategory =
  | 'travel'
  | 'beat-sync'
  | 'storytelling'
  | 'collage'
  | 'quotes';

export type ColorPreset =
  | 'original'
  | 'warm-film'
  | 'golden-hour'
  | 'moody-teal'
  | 'vintage-bw';

export type FontTheme = 'editorial-serif' | 'modern-sans' | 'handwritten';

export type MediaFitMode = 'cover' | 'contain-blur';

export type SlotTransition = 'fade' | 'zoom' | 'slide' | 'flash' | 'cut';

export type KenBurnsMotion =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right'
  | 'drift'
  | 'punch-zoom'
  | 'static';

export type LightLeakHue = 'amber' | 'rose' | 'cyan' | 'warm-gold' | 'violet';

export type CaptionAnimationVariant =
  | 'fade'
  | 'slide-up'
  | 'word-pop'
  | 'editorial'
  | 'handwritten'
  | 'pill';

export interface MediaSlot {
  id: string;
  label: string;
  acceptedType: 'image' | 'video' | 'both';
  durationInFrames: number;
  url?: string;
  mediaType?: 'image' | 'video';
  caption: string;
  transition: SlotTransition;
  placeholderScene: string;
}

export interface AudioTrack {
  url?: string;
  name?: string;
  volume: number;
}

export type TemplateRenderProps = {
  aspectRatio: AspectRatio;
  slots: MediaSlot[];
  hookTitle: string;
  location: string;
  routeDestination?: string;
  destinationWord?: string;
  closingLine: string;
  colorPreset: ColorPreset;
  fontTheme: FontTheme;
  mediaFit: MediaFitMode;
  audioTrack: AudioTrack;
};

export interface VideoTemplate {
  id: string;
  compositionId: string;
  name: string;
  category: TemplateCategory;
  description: string;
  tags: string[];
  accentGradient: string;
  durationInFrames: number;
  fps: number;
  defaultAspectRatio: AspectRatio;
  slots: MediaSlot[];
  defaultHookTitle: string;
  defaultLocation: string;
  defaultRouteDestination?: string;
  defaultDestinationWord?: string;
  defaultClosingLine: string;
  component: React.FC<TemplateRenderProps>;
}

export const ASPECT_RATIO_DIMENSIONS: Record<
  AspectRatio,
  { width: number; height: number; label: string; shortLabel: string }
> = {
  '9:16': {
    width: 1080,
    height: 1920,
    label: '9:16 Reels / Shorts',
    shortLabel: '1080×1920',
  },
  '16:9': {
    width: 1920,
    height: 1080,
    label: '16:9 YouTube',
    shortLabel: '1920×1080',
  },
};

export const CATEGORY_LABELS: Record<'all' | TemplateCategory, string> = {
  all: 'All',
  travel: 'Travel Vlog',
  'beat-sync': 'Beat-Sync',
  storytelling: 'Storytelling',
  collage: 'Collage',
  quotes: 'Quotes',
};
