import type { Metadata } from 'next';
import { ArgusTutorApp } from '@/components/tutor/ArgusTutorApp';

export const metadata: Metadata = {
  title: 'Argus Tutor — Agente de IA para Concursos & OAB',
  description:
    'Tire dúvidas de lei seca, enfrente pegadinhas da sua banca e crie flashcards SM-2 em segundos — sincronizado com o Argus Web e Mobile.',
};

export default function TutorPage() {
  return <ArgusTutorApp />;
}
