import React from 'react';
import { Composition } from 'remotion';
import {
  ArgusManifestoComposition,
  ArgusManifestoProps,
} from './ArgusManifestoComposition';

const DEFAULT_PROPS: ArgusManifestoProps = {
  clips: {
    slot1: 'clips/slot-1.mp4',
    slot2: 'clips/slot-2.mp4',
    slot3: 'clips/slot-3.mp4',
  },
  voiceoverSrc: 'clips/master-soundtrack.mp3',
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ArgusManifesto"
        component={ArgusManifestoComposition}
        durationInFrames={48 * 30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_PROPS}
      />
      <Composition
        id="ArgusManifesto60fps"
        component={ArgusManifestoComposition}
        durationInFrames={48 * 60}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_PROPS}
      />
    </>
  );
};
