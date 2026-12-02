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
import { Scene2RealEdital } from './scenes/Scene2RealEdital';
import { Scene3RealSimulator } from './scenes/Scene3RealSimulator';
import { Scene4RealRevancheSRS } from './scenes/Scene4RealRevancheSRS';
import { Scene5RealPsychometrics } from './scenes/Scene5RealPsychometrics';
import { Scene6OfficialClosing } from './scenes/Scene6OfficialClosing';

export interface ArgusManifestoProps {
  voiceoverSrc?: string;
  bgmSrc?: string;
}

function resolvePublicMedia(src: string): string {
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return staticFile(src.replace(/^\/+/, ''));
}

export const ArgusManifestoComposition: React.FC<ArgusManifestoProps> = ({
  voiceoverSrc,
  bgmSrc,
}) => {
  const { fps } = useVideoConfig();

  // Timeline v2 (30.0s = 900 frames @ 30fps) — 100% Fiel ao Sistema Argus Real:
  // 1. [0.0s – 2.8s]  Logo Reveal Rápido (2.8s)
  // 2. [2.8s – 8.6s]  Meu Edital Organizado 80/20 Real (5.8s)
  // 3. [8.6s – 15.8s] Simulador Real: Grifar + Riscar + Certeza Alta + Pegadinha Desmontada (7.2s)
  // 4. [15.8s – 21.4s] Automação Zero-Clique: Modo Revanche + Flashcard 3D SM-2 (5.6s)
  // 5. [21.4s – 25.8s] Psicometria TRI das Bancas + Guardião Cognitivo Real (4.4s)
  // 6. [25.8s – 30.0s] Encerramento Oficial + @argus_education (4.2s)
  const s1Start = 0;
  const s1Dur = Math.round(2.8 * fps);
  const s2Start = s1Start + s1Dur;
  const s2Dur = Math.round(5.8 * fps);
  const s3Start = s2Start + s2Dur;
  const s3Dur = Math.round(7.2 * fps);
  const s4Start = s3Start + s3Dur;
  const s4Dur = Math.round(5.6 * fps);
  const s5Start = s4Start + s4Dur;
  const s5Dur = Math.round(4.4 * fps);
  const s6Start = s5Start + s5Dur;
  const s6Dur = 30 * fps - s6Start;

  return (
    <AbsoluteFill style={{ backgroundColor: ARGUS_TOKENS.dark.surfaceBg }}>
      {bgmSrc ? <Audio src={resolvePublicMedia(bgmSrc)} volume={1} /> : null}
      {voiceoverSrc ? <Audio src={resolvePublicMedia(voiceoverSrc)} volume={1} /> : null}

      <Sequence from={s1Start} durationInFrames={s1Dur} name="01_LogoRevealRapido_0s-2.8s">
        <Scene1LogoReveal />
      </Sequence>

      <Sequence from={s2Start} durationInFrames={s2Dur} name="02_MeuEditalReal_2.8s-8.6s">
        <Scene2RealEdital />
      </Sequence>

      <Sequence from={s3Start} durationInFrames={s3Dur} name="03_SimuladorReal_8.6s-15.8s">
        <Scene3RealSimulator />
      </Sequence>

      <Sequence from={s4Start} durationInFrames={s4Dur} name="04_RevancheFlashcards_15.8s-21.4s">
        <Scene4RealRevancheSRS />
      </Sequence>

      <Sequence from={s5Start} durationInFrames={s5Dur} name="05_PsicometriaBancas_21.4s-25.8s">
        <Scene5RealPsychometrics />
      </Sequence>

      <Sequence from={s6Start} durationInFrames={s6Dur} name="06_Encerramento_argus_education_25.8s-30s">
        <Scene6OfficialClosing />
      </Sequence>
    </AbsoluteFill>
  );
};
