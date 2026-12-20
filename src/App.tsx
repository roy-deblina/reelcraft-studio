import React, { useCallback, useMemo, useRef, useState } from 'react';
import type { PlayerRef } from '@remotion/player';
import { TEMPLATE_REGISTRY, getTemplateById } from './templates/registry';
import type {
  AspectRatio,
  AudioTrack,
  TemplateRenderProps,
  VideoTemplate,
} from './templates/types';
import { TopBar } from './components/TopBar';
import { TemplateGallery } from './components/TemplateGallery';
import { PreviewStage } from './components/PreviewStage';
import { InspectorPanel } from './components/InspectorPanel';
import { ExportModal } from './components/ExportModal';

function createDefaultStateForTemplate(
  template: VideoTemplate,
  aspectRatio?: AspectRatio,
): TemplateRenderProps {
  return {
    aspectRatio: aspectRatio ?? template.defaultAspectRatio,
    slots: template.slots.map((slot) => ({ ...slot })),
    hookTitle: template.defaultHookTitle,
    location: template.defaultLocation,
    routeDestination: template.defaultRouteDestination,
    destinationWord: template.defaultDestinationWord,
    closingLine: template.defaultClosingLine,
    colorPreset:
      template.id === 'beat-sync-montage' ||
      template.id === 'hook-reel' ||
      template.id === 'monthly-recap-ticker'
        ? 'original'
        : template.id === 'kinetic-quote-broll'
          ? 'moody-teal'
          : template.id === 'super-8-film-strip' ||
              template.id === 'retro-viewfinder'
            ? 'golden-hour'
            : 'warm-film',
    fontTheme:
      template.id === 'polaroid-memory-stack' ||
      template.id === 'torn-paper-scrapbook' ||
      template.id === 'ripped-polaroid'
        ? 'handwritten'
        : template.id === 'beat-sync-montage' ||
            template.id === 'split-screen-dual-pov' ||
            template.id === 'hook-reel' ||
            template.id === 'monthly-recap-ticker' ||
            template.id === 'retro-viewfinder'
          ? 'modern-sans'
          : 'editorial-serif',
    mediaFit: 'cover',
    audioTrack: { volume: 0.75 },
  };
}

export const App: React.FC = () => {
  const [activeTemplateId, setActiveTemplateId] = useState<string>(
    TEMPLATE_REGISTRY[0].id,
  );
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [exportOpen, setExportOpen] = useState<boolean>(false);

  // Preserve edits per template so switching templates feels effortless
  const [templateStates, setTemplateStates] = useState<
    Record<string, TemplateRenderProps>
  >(() => {
    const initial: Record<string, TemplateRenderProps> = {};
    for (const tpl of TEMPLATE_REGISTRY) {
      initial[tpl.id] = createDefaultStateForTemplate(tpl, '9:16');
    }
    return initial;
  });

  const playerRef = useRef<PlayerRef | null>(null);
  const activeTemplate = useMemo(
    () => getTemplateById(activeTemplateId),
    [activeTemplateId],
  );

  const activeProps: TemplateRenderProps = useMemo(() => {
    const state =
      templateStates[activeTemplate.id] ??
      createDefaultStateForTemplate(activeTemplate, aspectRatio);
    return {
      ...state,
      aspectRatio,
    };
  }, [templateStates, activeTemplate, aspectRatio]);

  const updateActiveProps = useCallback(
    (updater: (prev: TemplateRenderProps) => TemplateRenderProps) => {
      setTemplateStates((prevMap) => {
        const current =
          prevMap[activeTemplate.id] ??
          createDefaultStateForTemplate(activeTemplate, aspectRatio);
        return {
          ...prevMap,
          [activeTemplate.id]: updater(current),
        };
      });
    },
    [activeTemplate, aspectRatio],
  );

  const handleSelectTemplate = (templateId: string) => {
    setActiveTemplateId(templateId);
    setCurrentFrame(0);
  };

  const handleChangeAspectRatio = (nextRatio: AspectRatio) => {
    setAspectRatio(nextRatio);
  };

  const handleResetTemplate = () => {
    const current = templateStates[activeTemplate.id];
    if (current) {
      current.slots.forEach((s) => {
        if (s.url?.startsWith('blob:')) URL.revokeObjectURL(s.url);
      });
      if (current.audioTrack.url?.startsWith('blob:')) {
        URL.revokeObjectURL(current.audioTrack.url);
      }
    }
    setTemplateStates((prev) => ({
      ...prev,
      [activeTemplate.id]: createDefaultStateForTemplate(
        activeTemplate,
        aspectRatio,
      ),
    }));
    playerRef.current?.seekTo(0);
    setCurrentFrame(0);
  };

  const handleUpdateSlotMedia = (
    slotId: string,
    url: string | undefined,
    mediaType?: 'image' | 'video',
  ) => {
    updateActiveProps((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) =>
        slot.id === slotId ? { ...slot, url, mediaType } : slot,
      ),
    }));
  };

  const handleUpdateSlotCaption = (slotId: string, caption: string) => {
    updateActiveProps((prev) => ({
      ...prev,
      slots: prev.slots.map((slot) =>
        slot.id === slotId ? { ...slot, caption } : slot,
      ),
    }));
  };

  const handleUpdateTextFields = (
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
  ) => {
    updateActiveProps((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateStyle = (
    patch: Partial<
      Pick<TemplateRenderProps, 'colorPreset' | 'fontTheme' | 'mediaFit'>
    >,
  ) => {
    updateActiveProps((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateAudio = (audioTrack: AudioTrack) => {
    updateActiveProps((prev) => ({ ...prev, audioTrack }));
  };

  const handleSeekToSlot = (slotIndex: number) => {
    const totalSlots = Math.max(1, activeProps.slots.length);
    let targetFrame = 0;

    if (activeTemplate.id === 'map-route-travel-opener') {
      const introOffset = 125;
      const clipSpan = Math.floor(
        (activeTemplate.durationInFrames - introOffset) / totalSlots,
      );
      targetFrame = introOffset + slotIndex * clipSpan + 10;
    } else if (activeTemplate.id === 'split-screen-dual-pov') {
      const pairIndex = Math.floor(slotIndex / 2);
      const totalPairs = Math.max(1, Math.ceil(totalSlots / 2));
      targetFrame = Math.floor(
        (pairIndex / totalPairs) * activeTemplate.durationInFrames + 12,
      );
    } else {
      targetFrame = Math.floor(
        (slotIndex / totalSlots) * activeTemplate.durationInFrames + 10,
      );
    }

    const clamped = Math.min(activeTemplate.durationInFrames - 1, targetFrame);
    playerRef.current?.seekTo(clamped);
    setCurrentFrame(clamped);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0B0C0F] text-[#F2F4F8] overflow-hidden">
      <TopBar
        activeTemplate={activeTemplate}
        aspectRatio={aspectRatio}
        onChangeAspectRatio={handleChangeAspectRatio}
        onResetTemplate={handleResetTemplate}
        onOpenExport={() => setExportOpen(true)}
      />

      {/* 3-Pane Studio Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <TemplateGallery
          templates={TEMPLATE_REGISTRY}
          activeTemplateId={activeTemplate.id}
          onSelectTemplate={handleSelectTemplate}
        />

        <PreviewStage
          template={activeTemplate}
          aspectRatio={aspectRatio}
          renderProps={activeProps}
          playerRef={playerRef}
          currentFrame={currentFrame}
          onFrameChange={setCurrentFrame}
        />

        <InspectorPanel
          template={activeTemplate}
          renderProps={activeProps}
          onUpdateSlotMedia={handleUpdateSlotMedia}
          onUpdateSlotCaption={handleUpdateSlotCaption}
          onUpdateTextFields={handleUpdateTextFields}
          onUpdateStyle={handleUpdateStyle}
          onUpdateAudio={handleUpdateAudio}
          onSeekToSlot={handleSeekToSlot}
        />
      </div>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        template={activeTemplate}
        aspectRatio={aspectRatio}
        renderProps={activeProps}
      />
    </div>
  );
};

export default App;
