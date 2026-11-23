/**
 * Utilitário de Feedback Háptico Web (HTML5 Vibration API)
 * Proporciona resposta tátil no navegador mobile ao acertar/errar questões ou virar flashcards.
 */
export const nativeHaptics = {
  /**
   * Vibração leve de toque (seleção de alternativas, clique de menu)
   */
  async lightImpact(): Promise<void> {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(15);
      } catch {}
    }
  },

  /**
   * Vibração média de impacto (virar flashcard, confirmar resposta)
   */
  async mediumImpact(): Promise<void> {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(30);
      } catch {}
    }
  },

  /**
   * Vibração de sucesso (acerto de questão ou término de simulado)
   */
  async success(): Promise<void> {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([20, 50, 40]);
      } catch {}
    }
  },

  /**
   * Vibração de alerta duplo (erro em pegadinha de banca)
   */
  async warning(): Promise<void> {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([40, 60, 40]);
      } catch {}
    }
  },

  /**
   * Vibração de erro (reprovação ou resposta incorreta)
   */
  async error(): Promise<void> {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([80, 50, 80]);
      } catch {}
    }
  },
};
