import React from 'react';
import { AbsoluteFill, Audio, Sequence, useVideoConfig } from 'remotion';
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

export const ArgusManifestoComposition: React.FC<ArgusManifestoProps> = ({
  clips,
  voiceoverSrc,
  bgmSrc,
}) => {
  const { fps } = useVideoConfig();

  // Timeline exata de 48 segundos:
  // 1. [0s–8s]   Logo Reveal (8s)
  // 2. [8s–13s]  Paleta de Cores (5s)
  // 3. [13s–18s] Tipografia (5s)
  // 4. [18s–25s] Ícones e Pattern (7s)
  // 5. [25s–36s] Placeholder de Mockups (11s -> 3 slots de 3.6s)
  // 6. [36s–42s] Grid Instagram 3x3 (6s)
  // 7. [42s–48s] Encerramento (6s)
  const s1Start = 0;
  const s1Dur = 8 * fps;
  const s2Start = 8 * fps;
  const s2Dur = 5 * fps;
  const s3Start = 13 * fps;
  const s3Dur = 5 * fps;
  const s4Start = 18 * fps;
  const s4Dur = 7 * fps;
  const s5Start = 25 * fps;
  const s5Dur = 11 * fps;
  const s6Start = 36 * fps;
  const s6Dur = 6 * fps;
  const s7Start = 42 * fps;
  const s7Dur = 6 * fps;

  return (
    <AbsoluteFill style={{ backgroundColor: ARGUS_TOKENS.dark.surfaceBg }}>
      {bgmSrc ? <Audio src={bgmSrc} volume={0.063} /> : null}
      {voiceoverSrc ? <Audio src={voiceoverSrc} volume={1} /> : null}

      <Sequence from={s1Start} durationInFrames={s1Dur} name="01_LogoReveal_0s-8s">
        <Scene1LogoReveal />
      </Sequence>

      <Sequence from={s2Start} durationInFrames={s2Dur} name="02_PaletaCores_8s-13s">
        <Scene2ColorPalette />
      </Sequence>

      <Sequence from={s3Start} durationInFrames={s3Dur} name="03_Tipografia_13s-18s">
        <Scene3Typography />
      </Sequence>

      <Sequence from={s4Start} durationInFrames={s4Dur} name="04_IconesPattern_18s-25s">
        <Scene4IconsPattern />
      </Sequence>

      <Sequence from={s5Start} durationInFrames={s5Dur} name="05_PlaceholderMockups_25s-36s">
        <Scene5MockupPlaceholders clips={clips} />
      </Sequence>

      <Sequence from={s6Start} durationInFrames={s6Dur} name="06_GridInstagram3x3_36s-42s">
        <Scene6InstagramGrid />
      </Sequence>

      <Sequence from={s7Start} durationInFrames={s7Dur} name="07_Encerramento_42s-48s">
        <Scene7Closing />
      </Sequence>
    </AbsoluteFill>
  );
};
