import { getSupabase, isSupabaseConfigured } from './supabase';
import { MistakeEntry, Flashcard, UserMetrics, QuestionAttempt, ExamNotice, StudentProfile } from './types';

export class SupabaseService {
  /**
   * Sincroniza o Caderno de Erros com o banco PostgreSQL no Supabase.
   */
  static async syncMistakes(userId: string, mistakes: MistakeEntry[]): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: true };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      // Upsert no banco
      const records = mistakes.map(m => ({
        id: m.id,
        user_id: userId,
        question_id: m.question.id,
        user_personal_note: m.userPersonalNote || '',
        is_overcome: m.isOvercome,
        last_attempt_date: m.attemptDate,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await client
        .from('mistakes_notebook')
        .upsert(records, { onConflict: 'id' });

      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      console.warn('Erro ao sincronizar erros com Supabase:', err?.message || err);
      return { success: false, error: err?.message };
    }
  }

  /**
   * Sincroniza os Flashcards de Repetição Espaçada (Curva Ebbinghaus / SM-2).
   */
  static async syncFlashcards(userId: string, flashcards: Flashcard[]): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: true };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      const records = flashcards.map(f => ({
        id: f.id,
        user_id: userId,
        subject_name: f.subjectName,
        topic_name: f.topicName,
        front: f.front,
        back: f.back,
        next_review_date: f.nextReviewDate,
        interval_days: f.intervalDays,
        repetitions: f.repetitions,
        ease_factor: f.easeFactor,
        created_at: new Date().toISOString(),
      }));

      const { error } = await client
        .from('flashcards')
        .upsert(records, { onConflict: 'id' });

      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      console.warn('Erro ao sincronizar flashcards com Supabase:', err?.message || err);
      return { success: false, error: err?.message };
    }
  }

  /**
   * Registra uma tentativa de resposta e o diagnóstico cognitivo no Supabase.
   */
  static async recordAttempt(userId: string, attempt: QuestionAttempt): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: true };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      const { error } = await client
        .from('question_attempts')
        .insert({
          id: attempt.id,
          user_id: userId,
          question_id: attempt.questionId,
          selected_option_id: attempt.selectedOptionId,
          is_correct: attempt.isCorrect,
          time_spent_seconds: attempt.timeSpentSeconds,
          error_type: attempt.diagnostic?.errorType || null,
          ai_diagnostic: attempt.diagnostic || null,
          answered_at: attempt.answeredAt || new Date().toISOString(),
        });

      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      console.warn('Erro ao salvar tentativa no Supabase:', err?.message || err);
      return { success: false, error: err?.message };
    }
  }

  /**
   * Salva métricas consolidadas do estudante no perfil.
   */
  static async syncMetrics(userId: string, metrics: UserMetrics): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: true };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      const { error } = await client
        .from('profiles')
        .update({
          streak_days: metrics.streakDays,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      console.warn('Erro ao sincronizar perfil com Supabase:', err?.message || err);
      return { success: false, error: err?.message };
    }
  }

  /**
   * Sincroniza o Passaporte Cognitivo e Animal Guardião no perfil do Supabase.
   */
  static async syncStudentProfile(userId: string, profile: StudentProfile): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: true };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      const { error } = await client
        .from('profiles')
        .update({
          full_name: profile.name,
          target_exam: profile.targetExamTitle || profile.targetCareer,
          daily_hours_goal: profile.dailyHoursGoal,
          avatar_animal: profile.guardianAnimalId,
          war_name: profile.warName,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      console.warn('Erro ao sincronizar perfil do estudante com Supabase:', err?.message || err);
      return { success: false, error: err?.message };
    }
  }

  /**
   * Autentica o usuário no Supabase com email e senha.
   */
  static async signIn(email: string, password: string): Promise<{ success: boolean; user?: any; token?: string; error?: string }> {
    if (!isSupabaseConfigured()) {
      const mockToken = `jwt_mock_${Date.now()}`;
      return {
        success: true,
        user: { id: 'usr_offline', email, name: email.split('@')[0] },
        token: mockToken,
      };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;

      return {
        success: true,
        user: data.user,
        token: data.session?.access_token,
      };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Falha ao autenticar' };
    }
  }

  /**
   * Registra um novo usuário com perfil inicial.
   */
  static async signUp(email: string, password: string, fullName: string): Promise<{ success: boolean; user?: any; error?: string }> {
    if (!isSupabaseConfigured()) {
      return {
        success: true,
        user: { id: 'usr_offline', email, name: fullName },
      };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw error;

      return { success: true, user: data.user };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Falha ao registrar' };
    }
  }

  /**
   * Envia link mágico (OTP) para login sem senha por e-mail
   */
  static async signInWithEmail(email: string, redirectTo?: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: false, error: 'Supabase não configurado. Verifique NEXT_PUBLIC_SUPABASE_URL.' };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      const callbackUrl = redirectTo || (typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined);

      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: callbackUrl,
        },
      });

      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      console.error('Erro no login por email:', err);
      return { success: false, error: err?.message || 'Falha ao enviar link de acesso' };
    }
  }

  /**
   * Autenticação com 1 clique via Google OAuth
   */
  static async signInWithGoogle(redirectTo?: string): Promise<{ success: boolean; url?: string; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { success: false, error: 'Supabase não configurado. Verifique NEXT_PUBLIC_SUPABASE_URL.' };
    }

    try {
      const client = getSupabase();
      if (!client) return { success: false, error: 'Cliente Supabase indisponível' };

      const callbackUrl =
        redirectTo || (typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined);

      const { data, error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;

      return { success: true, url: data?.url };
    } catch (err: any) {
      console.error('Erro na autenticação com Google:', err);
      return { success: false, error: err?.message || 'Falha ao conectar com o Google' };
    }
  }

  /**
   * Encerra a sessão ativa.
   */
  static async signOut(): Promise<{ success: boolean }> {
    if (!isSupabaseConfigured()) return { success: true };
    try {
      const client = getSupabase();
      if (client) await client.auth.signOut();
      return { success: true };
    } catch (err) {
      return { success: true };
    }
  }

  /**
   * Recupera a sessão atual ou valida token JWT.
   */
  static async getSession(): Promise<{ user: any | null; token: string | null }> {
    if (!isSupabaseConfigured()) {
      return { user: null, token: null };
    }
    try {
      const client = getSupabase();
      if (!client) return { user: null, token: null };
      const { data } = await client.auth.getSession();
      return {
        user: data.session?.user || null,
        token: data.session?.access_token || null,
      };
    } catch {
      return { user: null, token: null };
    }
  }

  /**
   * Hidrata dados de estudo salvos no Supabase (perfil, flashcards e métricas) ao autenticar em novo dispositivo.
   */
  static async fetchUserStudyData(userId: string): Promise<{
    flashcards?: Flashcard[];
    streakDays?: number;
    profilePatch?: Partial<StudentProfile>;
  } | null> {
    if (!isSupabaseConfigured() || !userId || userId === 'usr_offline' || userId === 'user-demo') {
      return null;
    }
    try {
      const client = getSupabase();
      if (!client) return null;

      const [profileRes, flashcardsRes] = await Promise.all([
        client
          .from('profiles')
          .select('full_name, target_exam, daily_hours_goal, streak_days, avatar_animal, war_name')
          .eq('id', userId)
          .maybeSingle(),
        client
          .from('flashcards')
          .select('*')
          .eq('user_id', userId)
          .order('next_review_date', { ascending: true })
          .limit(500),
      ]);

      const remoteCards: Flashcard[] | undefined =
        !flashcardsRes.error && Array.isArray(flashcardsRes.data) && flashcardsRes.data.length > 0
          ? flashcardsRes.data.map((row: any) => ({
              id: String(row.id),
              subjectName: row.subject_name || 'Revisão Geral',
              topicName: row.topic_name || 'Tópico',
              front: row.front || '',
              back: row.back || '',
              nextReviewDate: row.next_review_date || new Date().toISOString().split('T')[0],
              intervalDays: Number(row.interval_days) || 1,
              repetitions: Number(row.repetitions) || 0,
              easeFactor: Number(row.ease_factor) || 2.5,
              errorOriginQuestionId: row.error_origin_question_id || undefined,
            }))
          : undefined;

      const p = profileRes.data;
      const profilePatch: Partial<StudentProfile> | undefined = p
        ? {
            ...(p.full_name ? { name: p.full_name } : {}),
            ...(p.target_exam ? { targetExamTitle: p.target_exam } : {}),
            ...(typeof p.daily_hours_goal === 'number' ? { dailyHoursGoal: p.daily_hours_goal } : {}),
            ...(p.avatar_animal ? { guardianAnimalId: p.avatar_animal } : {}),
            ...(p.war_name ? { warName: p.war_name } : {}),
          }
        : undefined;

      return {
        flashcards: remoteCards,
        streakDays: typeof p?.streak_days === 'number' ? p.streak_days : undefined,
        profilePatch,
      };
    } catch {
      return null;
    }
  }
}

