import React from 'react';
import { Easing, interpolate } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { BRAND_LOGO_VECTOR, BrandLogo } from '../brand/loadBrandSource';

interface VectorBrandLogoRevealProps {
  frame: number;
  fps: number;
  size?: number;
}

const SQUIRCLE_PATH =
  'M 26 2 H 74 A 24 24 0 0 1 98 26 V 74 A 24 24 0 0 1 74 98 H 26 A 24 24 0 0 1 2 74 V 26 A 24 24 0 0 1 26 2 Z';

export const VectorBrandLogoReveal: React.FC<VectorBrandLogoRevealProps> = ({
  frame,
  fps,
  size = 300,
}) => {
  const easeCubic = Easing.bezier(0.22, 1, 0.36, 1);

  // Traçado vetorial rápido, dinâmico e sem espera morta (conclui em 1.65s!)
  const squircleDraw = interpolate(frame, [0, 0.85 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const wingDraw = interpolate(frame, [0.22 * fps, 1.35 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const diamondDraw = interpolate(frame, [0.75 * fps, 1.55 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const fillProgress = interpolate(frame, [1.2 * fps, 1.75 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const officialSwapOpacity = interpolate(frame, [1.55 * fps, 1.95 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const glowIntensity = interpolate(frame, [1.1 * fps, 1.85 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const squircleEvolved = evolvePath(squircleDraw, SQUIRCLE_PATH);
  const wingEvolved = evolvePath(wingDraw, BRAND_LOGO_VECTOR.wingPath);
  const diamondEvolved = evolvePath(diamondDraw, BRAND_LOGO_VECTOR.diamondPath);

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -size * 0.24,
          borderRadius: 9999,
          opacity: glowIntensity * 0.9,
          background:
            'radial-gradient(circle, rgba(56,189,248,0.4) 0%, rgba(67,56,202,0.26) 50%, transparent 74%)',
          filter: 'blur(34px)',
          transform: `scale(${0.85 + glowIntensity * 0.15})`,
        }}
      />

      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 1 - officialSwapOpacity,
        }}
      >
        <path
          d={SQUIRCLE_PATH}
          fill={BRAND_LOGO_VECTOR.squircleFill}
          fillOpacity={fillProgress}
          stroke={fillProgress > 0.35 ? BRAND_LOGO_VECTOR.squircleStroke : '#64748B'}
          strokeWidth={2.5}
          strokeDasharray={squircleEvolved.strokeDasharray}
          strokeDashoffset={squircleEvolved.strokeDashoffset}
          strokeLinecap="round"
        />

        <path
          d={BRAND_LOGO_VECTOR.wingPath}
          fill={BRAND_LOGO_VECTOR.wingFill}
          fillOpacity={fillProgress}
          stroke={BRAND_LOGO_VECTOR.wingFill}
          strokeOpacity={1 - fillProgress * 0.85}
          strokeWidth={1.8}
          strokeDasharray={wingEvolved.strokeDasharray}
          strokeDashoffset={wingEvolved.strokeDashoffset}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <path
          d={BRAND_LOGO_VECTOR.diamondPath}
          fill={BRAND_LOGO_VECTOR.diamondFill}
          fillOpacity={fillProgress}
          stroke={BRAND_LOGO_VECTOR.diamondFill}
          strokeOpacity={1 - fillProgress * 0.7}
          strokeWidth={1.8}
          strokeDasharray={diamondEvolved.strokeDasharray}
          strokeDashoffset={diamondEvolved.strokeDashoffset}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>

      <div
        style={{
          position: 'relative',
          opacity: officialSwapOpacity,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <BrandLogo size={size} showGlow={false} />
      </div>
    </div>
  );
};
