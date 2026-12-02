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
  size = 340,
}) => {
  const easeCubic = Easing.bezier(0.22, 1, 0.36, 1);

  // Sincronizado com a narração:
  // [0.3s-5.2s] contorno base | [5.0s-9.6s] "O traço, o foco, a estratégia..." | [9.2s-11.2s] "Um sistema com visão"
  const squircleDraw = interpolate(frame, [0.3 * fps, 5.0 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const wingDraw = interpolate(frame, [4.6 * fps, 9.4 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const diamondDraw = interpolate(frame, [7.8 * fps, 10.6 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const fillProgress = interpolate(frame, [9.6 * fps, 11.2 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const officialSwapOpacity = interpolate(frame, [10.6 * fps, 11.5 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeCubic,
  });

  const glowIntensity = interpolate(frame, [9.8 * fps, 11.4 * fps], [0, 1], {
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
          inset: -size * 0.22,
          borderRadius: 9999,
          opacity: glowIntensity * 0.88,
          background:
            'radial-gradient(circle, rgba(56,189,248,0.36) 0%, rgba(67,56,202,0.24) 50%, transparent 74%)',
          filter: 'blur(36px)',
          transform: `scale(${0.86 + glowIntensity * 0.14})`,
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
