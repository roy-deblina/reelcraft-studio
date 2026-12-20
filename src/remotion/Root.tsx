import React from 'react';
import { Composition } from 'remotion';
import { TEMPLATE_REGISTRY } from '../templates/registry';
import {
  ASPECT_RATIO_DIMENSIONS,
  type TemplateRenderProps,
} from '../templates/types';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {TEMPLATE_REGISTRY.map((template) => {
        const defaultProps: TemplateRenderProps = {
          aspectRatio: template.defaultAspectRatio,
          slots: template.slots,
          hookTitle: template.defaultHookTitle,
          location: template.defaultLocation,
          routeDestination: template.defaultRouteDestination,
          destinationWord: template.defaultDestinationWord,
          closingLine: template.defaultClosingLine,
          colorPreset: 'warm-film',
          fontTheme: 'editorial-serif',
          mediaFit: 'cover',
          audioTrack: { volume: 0.75 },
        };

        const dims = ASPECT_RATIO_DIMENSIONS[template.defaultAspectRatio];

        return (
          <Composition
            key={template.compositionId}
            id={template.compositionId}
            component={template.component}
            durationInFrames={template.durationInFrames}
            fps={template.fps}
            width={dims.width}
            height={dims.height}
            defaultProps={defaultProps}
            calculateMetadata={({ props }) => {
              const ar = props.aspectRatio ?? template.defaultAspectRatio;
              const resolved = ASPECT_RATIO_DIMENSIONS[ar];
              return {
                width: resolved.width,
                height: resolved.height,
                durationInFrames: template.durationInFrames,
                fps: template.fps,
              };
            }}
          />
        );
      })}
    </>
  );
};
