import React from 'react';
import type { Metadata } from 'next';
import { CarouselReelsStudio } from '@/components/marketing/CarouselReelsStudio';

export const metadata: Metadata = {
  title: 'Estúdio de Carrosséis & Reels',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CarrosseisStudioPage() {
  return <CarouselReelsStudio />;
}
