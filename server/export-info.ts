import type { AspectRatio, TemplateRenderProps } from '../src/templates/types';
import { ASPECT_RATIO_DIMENSIONS } from '../src/templates/types';

export type ExportResolution = '1080p' | '4k';
export type ExportFps = 30 | 60;
export type ExportQuality = 'high' | 'balanced' | 'prores';

export interface ExportSettings {
  compositionId: string;
  templateSlug: string;
  aspectRatio: AspectRatio;
  resolution: ExportResolution;
  fps: ExportFps;
  quality: ExportQuality;
  propsFilePath?: string;
}

export interface ExportCommandBundle {
  outputFile: string;
  dimensions: { width: number; height: number };
  command: string;
  studioCommand: string;
  notes: string[];
}

/**
 * Generates Apple Silicon hardware-accelerated Remotion CLI commands
 * optimized for M-series Macs (including M5 Max MacBook Pro).
 */
export function buildLocalExportCommand(
  settings: ExportSettings,
): ExportCommandBundle {
  const baseDims = ASPECT_RATIO_DIMENSIONS[settings.aspectRatio];
  const scale = settings.resolution === '4k' ? 2 : 1;
  const width = baseDims.width * scale;
  const height = baseDims.height * scale;

  const isProRes = settings.quality === 'prores';
  const ext = isProRes ? 'mov' : 'mp4';
  const arTag = settings.aspectRatio === '9:16' ? '9x16' : '16x9';
  const outputFile = `out/${settings.templateSlug}-${arTag}-${settings.resolution}.${ext}`;

  const args: string[] = [
    'npx remotion render',
    'src/remotion/index.ts',
    settings.compositionId,
    outputFile,
  ];

  if (isProRes) {
    args.push('--codec=prores', '--prores-profile=422-hq');
  } else {
    const crf = settings.quality === 'high' ? 16 : 21;
    args.push(
      '--codec=h264',
      `--crf=${crf}`,
      '--pixel-format=yuv420p',
      '--x264-preset=fast',
    );
  }

  args.push('--concurrency=auto', '--gl=angle');

  if (scale > 1) {
    args.push(`--scale=${scale}`);
  }

  if (settings.propsFilePath) {
    args.push(`--props=${settings.propsFilePath}`);
  }

  return {
    outputFile,
    dimensions: { width, height },
    command: args.join(' '),
    studioCommand: 'npx remotion studio src/remotion/index.ts',
    notes: [
      'Uses --codec=h264 and --concurrency=auto to saturate Apple Silicon performance cores and VideoToolbox hardware acceleration.',
      'For local uploaded media in CLI renders, place files in public/media/ and reference their paths in render-props.json.',
      'Instagram Reels & YouTube Shorts recommend 1080×1920 H.264 yuv420p MP4 at 30fps or 60fps for crisp playback without re-compression artifacts.',
    ],
  };
}

/**
 * Creates a clean JSON-serializable props payload for Remotion CLI `--props=`.
 * Local blob:// URLs from browser drag-and-drop are annotated with guidance.
 */
export function buildSerializableRenderProps(
  props: TemplateRenderProps,
): Record<string, unknown> {
  return {
    ...props,
    slots: props.slots.map((slot) => ({
      ...slot,
      url:
        slot.url && slot.url.startsWith('blob:')
          ? undefined
          : slot.url,
    })),
    audioTrack: {
      ...props.audioTrack,
      url:
        props.audioTrack.url && props.audioTrack.url.startsWith('blob:')
          ? undefined
          : props.audioTrack.url,
    },
  };
}
