import React from 'react';
import { Composition } from 'remotion';
import {
  ArgusManifestoComposition,
  ArgusManifestoProps,
} from './ArgusManifestoComposition';

const DEFAULT_PROPS: ArgusManifestoProps = {
  bgmSrc: 'clips/bgm-v2.mp3',
  voiceoverSrc: undefined,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ArgusManifesto"
        component={ArgusManifestoComposition}
        durationInFrames={30 * 30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_PROPS}
      />
      <Composition
        id="ArgusManifesto60fps"
        component={ArgusManifestoComposition}
        durationInFrames={30 * 60}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_PROPS}
      />
    </>
  );
};
