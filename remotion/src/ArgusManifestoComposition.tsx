import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useVideoConfig,
} from 'remotion';
import { ARGUS_TOKENS } from './brand/loadBrandSource';
import { Scene1LogoReveal } from './scenes/Scene1LogoReveal';
import { Scene2ColorPalette } from './scenes/Scene2ColorPalette';
import { Scene3Typography } from './scenes/Scene3Typography';
import { Scene4IconsPattern } from './scenes/Scene4IconsPattern';
import {
  MockupClipSlots,
  Scene5MockupPlaceholders,
} from './scenes/Scene5MockupPlaceholders';
import { Scene6InstagramGrid } from './scenes/Scene6InstagramGrid';
import { Scene7Closing } from './scenes/Scene7Closing';

export interface ArgusManifestoProps {
  clips?: MockupClipSlots;
  voiceoverSrc?: string;
  bgmSrc?: string;
}

function resolvePublicMedia(src: string): string {
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return staticFile(src.replace(/^\/+/, ''));
}

export const ArgusManifestoComposition: React.FC<ArgusManifestoProps> = ({
  clips,
  voiceoverSrc,
  bgmSrc,
}) => {
  const { fps } = useVideoConfig();

  // Timeline de 48.0s (1.440 frames @ 30fps) sincronizada milimetricamente com ElevenLabs + Sound Design:
  // 1. [0.0s – 13.0s] Logo Reveal (13.0s)
  // 2. [13.0s – 17.5s] Paleta de Cores (4.5s)
  // 3. [17.5s – 22.0s] Tipografia (4.5s)
  // 4. [22.0s – 27.6s] Ícones e Pattern (5.6s)
  // 5. [27.6s – 38.4s] UI Real App Mobile (3 cortes) + Mesa Editorial (10.8s)
  // 6. [38.4s – 43.2s] Grid Instagram 3x3 @argus (4.8s)
  // 7. [43.2s – 48.0s] Encerramento (4.8s)
  const s1Start = 0;
  const s1Dur = Math.round(13.0 * fps);
  const s2Start = s1Start + s1Dur;
  const s2Dur = Math.round(4.5 * fps);
  const s3Start = s2Start + s2Dur;
  const s3Dur = Math.round(4.5 * fps);
  const s4Start = s3Start + s3Dur;
  const s4Dur = Math.round(5.6 * fps);
  const s5Start = s4Start + s4Dur;
  const s5Dur = Math.round(10.8 * fps);
  const s6Start = s5Start + s5Dur;
  const s6Dur = Math.round(4.8 * fps);
  const s7Start = s6Start + s6Dur;
  const s7Dur = 48 * fps - s7Start;

  return (
    <AbsoluteFill style={{ backgroundColor: ARGUS_TOKENS.dark.surfaceBg }}>
      {bgmSrc ? <Audio src={resolvePublicMedia(bgmSrc)} volume={0.063} /> : null}
      {voiceoverSrc ? <Audio src={resolvePublicMedia(voiceoverSrc)} volume={1} /> : null}

      <Sequence from={s1Start} durationInFrames={s1Dur} name="01_LogoReveal_0s-13s">
        <Scene1LogoReveal />
      </Sequence>

      <Sequence from={s2Start} durationInFrames={s2Dur} name="02_PaletaCores_13s-17.5s">
        <Scene2ColorPalette />
      </Sequence>

      <Sequence from={s3Start} durationInFrames={s3Dur} name="03_Tipografia_17.5s-22s">
        <Scene3Typography />
      </Sequence>

      <Sequence from={s4Start} durationInFrames={s4Dur} name="04_IconesPattern_22s-27.6s">
        <Scene4IconsPattern />
      </Sequence>

      <Sequence from={s5Start} durationInFrames={s5Dur} name="05_AppRealEMateria_27.6s-38.4s">
        <Scene5MockupPlaceholders clips={clips} />
      </Sequence>

      <Sequence from={s6Start} durationInFrames={s6Dur} name="06_GridInstagram3x3_38.4s-43.2s">
        <Scene6InstagramGrid />
      </Sequence>

      <Sequence from={s7Start} durationInFrames={s7Dur} name="07_Encerramento_43.2s-48s">
        <Scene7Closing />
      </Sequence>
    </AbsoluteFill>
  );
};
