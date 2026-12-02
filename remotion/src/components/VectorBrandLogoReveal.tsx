import React from 'react';
import { Easing, interpolate } from 'remotion';
import { evolvePath } from '@remotion/paths';
import { BRAND_LOGO_VECTOR, BrandLogo } from '../brand/loadBrandSource';

interface VectorBrandLogoRevealProps {
  frame: number;
  fps: number;
  size?: number;
}

// Path explícito para o squircle x=2 y=2 w=96 h=96 rx=24 (idêntico ao <rect> de BrandLogo.tsx)
const SQUIRCLE_PATH =
  'M 26 2 H 74 A 24 24 0 0 1 98 26 V 74 A 24 24 0 0 1 74 98 H 26 A 24 24 0 0 1 2 74 V 26 A 24 24 0 0 1 26 2 Z';

export const VectorBrandLogoReveal: React.FC<VectorBrandLogoRevealProps> = ({
  frame,
  fps,
  size = 340,
}) => {
  const easeCubic = Easing.bezier(0.22, 1, 0.36, 1);

  const squircleDraw = interpolate(frame, [0.2 * fps, 2.3 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const wingDraw = interpolate(frame, [1.0 * fps, 3.8 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const diamondDraw = interpolate(frame, [2.2 * fps, 4.4 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const fillProgress = interpolate(frame, [4.2 * fps, 5.7 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const officialSwapOpacity = interpolate(frame, [5.4 * fps, 6.4 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const glowIntensity = interpolate(frame, [4.4 * fps, 6.2 * fps], [0, 1], {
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
      {/* Halo ciano inspirado em BrandLogo.tsx showGlow */}
      <div
        style={{
          position: 'absolute',
          inset: -size * 0.22,
          borderRadius: 9999,
          opacity: glowIntensity * 0.85,
          background:
            'radial-gradient(circle, rgba(56,189,248,0.34) 0%, rgba(67,56,202,0.22) 50%, transparent 74%)',
          filter: 'blur(36px)',
          transform: `scale(${0.86 + glowIntensity * 0.14})`,
        }}
      />

      {/* Camada de desenho vetorial progressivo */}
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
          strokeWidth={1.65}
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
          strokeWidth={1.65}
          strokeDasharray={diamondEvolved.strokeDasharray}
          strokeDashoffset={diamondEvolved.strokeDashoffset}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>

      {/* Crossfade cirúrgico no componente real BrandLogo.tsx */}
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
