import { NextRequest } from 'next/server';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { POST as checkoutPost, GET as checkoutGet } from '@/app/api/checkout/route';
import { POST as webhookPost } from '@/app/api/webhooks/payment/route';
import { POST as registerPost } from '@/app/api/auth/register/route';
import { GET as leadsGet, POST as leadsPost } from '@/app/api/leads/route';
import { GET as supportGet, POST as supportPost } from '@/app/api/support/route';
import { POST as welcomeEmailPost } from '@/app/api/welcome-email/route';
import { TransactionManager } from '@/lib/transactions';
import { reconcileConfirmedSubscriptionForUser } from '@/lib/subscriptionReconciler';
import { resolveServerUserSession } from '@/lib/serverSession';
import { signAccessCookiePayload } from '@/lib/signedAccessToken';
import * as supabaseMod from '@/lib/supabase';

describe('Auditoria Adversarial — Ataques Financeiros, Dados, Sessão & Abuso (Argus Web)', () => {
  beforeEach(() => {
    process.env.ARGUS_UNIT_TEST_CAPTCHA_BYPASS = 'true';
    process.env.ASAAS_WEBHOOK_SECRET = 'sec_test_asaas_hmac_2026';
    process.env.SESSION_SIGNING_SECRET = 'argus_test_signing_secret_32_chars_min_2026';
    vi.restoreAllMocks();
  });

  afterEach(() => {
    delete process.env.ARGUS_UNIT_TEST_CAPTCHA_BYPASS;
    delete process.env.ASAAS_WEBHOOK_SECRET;
  });

  it('FIN-1: ignora adulteração de preço, desconto 99% e status=confirmed enviados pelo cliente', async () => {
    const req = new NextRequest('http://localhost:3000/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.11' },
      body: JSON.stringify({
        planId: 'black',
        billingCycle: 'vitalicio',
        paymentMethod: 'pix',
        amount: 0.01,
        finalAmount: 0,
        discountPercent: 99,
        status: 'confirmed',
        isPaid: true,
        userEmail: 'fraude.preco@exemplo.com',
        cpfCnpj: '11144477735',
      }),
    });
    const res = await checkoutPost(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.amount).toBe(1497);
    expect(data.status).toBe('pending_payment');
  });

  it('FIN-2: bloqueia cupom sobre o Passe R$ 97 e rejeita cupons falsos de 100%', async () => {
    const reqPass = new NextRequest('http://localhost:3000/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.12' },
      body: JSON.stringify({
        planId: 'lancamento',
        couponCode: 'LANCAMENTO20',
        userEmail: 'cupom.stack@exemplo.com',
        cpfCnpj: '11144477735',
      }),
    });
    expect((await (await checkoutPost(reqPass)).json()).amount).toBe(97);

    const reqFake = new NextRequest('http://localhost:3000/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.13' },
      body: JSON.stringify({
        planId: 'pro',
        billingCycle: 'annual',
        couponCode: 'FREE100',
        userEmail: 'cupom.falso@exemplo.com',
        cpfCnpj: '11144477735',
      }),
    });
    expect((await (await checkoutPost(reqFake)).json()).amount).toBe(588);
  });

  it('FIN-3: bloqueia Prototype Property Lookup (planId = toString / __proto__ / constructor)', async () => {
    for (const protoKey of ['toString', '__proto__', 'constructor', 'valueOf']) {
      const req = new NextRequest('http://localhost:3000/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': `198.51.100.${20 + protoKey.length}` },
        body: JSON.stringify({ planId: protoKey, userEmail: 'proto@exemplo.com', cpfCnpj: '11144477735' }),
      });
      const res = await checkoutPost(req);
      const data = await res.json();
      expect(res.status).toBe(400);
      expect(data.code).toBe('INVALID_PLAN');
    }
  });

  it('FIN-4: rejeita subpagamento no webhook (R$ 1,00 pago para plano de R$ 1.497,00)', async () => {
    const txId = `tx_underpay_${Date.now()}`;
    await TransactionManager.createAsync({
      id: txId, planId: 'black', billingCycle: 'annual', amount: 1497, paymentMethod: 'pix',
      status: 'pending_payment', provider: 'asaas', userEmail: 'sub@exemplo.com', userName: 'Atacante',
      createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 900000).toISOString(),
    });
    const req = new NextRequest('http://localhost:3000/api/webhooks/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'asaas-access-token': 'sec_test_asaas_hmac_2026' },
      body: JSON.stringify({ id: `evt_under_${Date.now()}`, event: 'PAYMENT_RECEIVED', payment: { id: txId, value: 1.0 } }),
    });
    expect((await webhookPost(req)).status).toBe(400);
    expect((await TransactionManager.getAsync(txId))?.status).toBe('pending_payment');
  });

  it('FIN-5: revoga imediatamente a assinatura ao receber webhook de estorno/chargeback (PAYMENT_REFUNDED)', async () => {
    const txId = `tx_refund_${Date.now()}`;
    await TransactionManager.createAsync({
      id: txId, planId: 'elite', billingCycle: 'annual', amount: 1068, paymentMethod: 'card',
      status: 'pending_payment', provider: 'asaas', userEmail: 'estorno@exemplo.com', userName: 'Estorno',
      createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 900000).toISOString(),
    });
    await TransactionManager.confirmAsync(txId, 'asaas', txId);

    const refundReq = new NextRequest('http://localhost:3000/api/webhooks/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'asaas-access-token': 'sec_test_asaas_hmac_2026' },
      body: JSON.stringify({ id: `evt_ref_${Date.now()}`, event: 'PAYMENT_REFUNDED', payment: { id: txId, value: 1068 } }),
    });
    const res = await webhookPost(refundReq);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.revoked).toBe(true);
    expect((await TransactionManager.getAsync(txId))?.status).toBe('failed');
  });

  it('FIN-6: impede reativação de assinatura cancelada e bloqueia sequestro de compra sem e-mail confirmado', async () => {
    const cancelledClient: any = {
      from: (table: string) =>
        table === 'profiles'
          ? { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { subscription_tier: 'aspirante', subscription_status: 'cancelled' } }) }) }) }
          : {},
    };
    const resCancelled = await reconcileConfirmedSubscriptionForUser(cancelledClient, 'uid-revoked', 'revoked@exemplo.com');
    expect(resCancelled.isActivePaid).toBe(false);
    expect(resCancelled.plan).toBe('aspirante');

    let queriedByEmail = false;
    const unverifiedClient: any = {
      from: (table: string) => {
        if (table === 'profiles') {
          return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) };
        }
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({ order: () => ({ limit: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
              ilike: () => {
                queriedByEmail = true;
                return { order: () => ({ limit: () => ({ maybeSingle: async () => ({ data: { id: 'tx_victim', plan_id: 'black' } }) }) }) };
              },
            }),
          }),
        };
      },
    };
    const resUnverified = await reconcileConfirmedSubscriptionForUser(
      unverifiedClient, 'uid-squatter', 'vitima@empresa.com', { emailConfirmed: false }
    );
    expect(queriedByEmail).toBe(false);
    expect(resUnverified.isActivePaid).toBe(false);
  });

  it('FIN-7: bloqueia cookie argus_user_access antigo (365 dias) quando o banco revoga o perfil por chargeback', async () => {
    const signedCookie = await signAccessCookiePayload({
      status: 'ativa', isPayingOrCommitted: true, planId: 'black', userId: 'uid-chargeback-99',
    });
    vi.spyOn(supabaseMod, 'isSupabaseConfigured').mockReturnValue(true);
    const fakeSupa: any = {
      auth: { getUser: async () => ({ data: { user: { id: 'uid-chargeback-99', email: 'cb@exemplo.com' } }, error: null }) },
      from: () => ({
        select: () => ({
          eq: () => ({ maybeSingle: async () => ({ data: { subscription_tier: 'aspirante', subscription_status: 'cancelled' } }) }),
        }),
      }),
    };
    vi.spyOn(supabaseMod, 'getSupabaseServiceRole').mockReturnValue(fakeSupa);
    vi.spyOn(supabaseMod, 'getSupabase').mockReturnValue(fakeSupa);

    const req = new Request('http://localhost:3000/api/discursive', {
      headers: { authorization: 'Bearer valid.jwt.token', cookie: `argus_user_access=${encodeURIComponent(signedCookie!)}` },
    });
    const sess = await resolveServerUserSession(req, '/api/discursive');
    expect(sess.authenticated).toBe(true);
    expect(sess.isPaid).toBe(false);
    expect(sess.plan).toBe('aspirante');
  });

  it('DATA-1: bloqueia IDOR em GET /api/checkout?txId=... quando atacante consulta transação alheia', async () => {
    const victimTx = `tx_victim_${Date.now()}`;
    await TransactionManager.createAsync({
      id: victimTx, planId: 'pro', billingCycle: 'annual', amount: 588, paymentMethod: 'pix',
      status: 'pending_payment', provider: 'simulated', userEmail: 'vitima@exemplo.com', userName: 'Vítima',
      createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 900000).toISOString(),
    });
    const attackerReq = new NextRequest(`http://localhost:3000/api/checkout?txId=${victimTx}`);
    expect((await checkoutGet(attackerReq)).status).toBe(403);
  });

  it('DATA-2: impede vazamento de PII em /api/leads e /api/support e bloqueia Open Email Relay em /api/welcome-email', async () => {
    await leadsPost(new NextRequest('http://localhost:3000/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.44' },
      body: JSON.stringify({ name: 'Maria Secreta', email: 'maria.secreta@privado.com', phone: '11999998888', editalSlug: 'pf-2026' }),
    }));
    const publicLeadsBody = JSON.stringify(await (await leadsGet(new NextRequest('http://localhost:3000/api/leads'))).json());
    expect(publicLeadsBody).not.toContain('maria.secreta@privado.com');
    expect(publicLeadsBody).not.toContain('11999998888');

    expect((await supportGet(new NextRequest('http://localhost:3000/api/support'))).status).toBe(401);

    const relayAttempt = await welcomeEmailPost(new Request('http://localhost:3000/api/welcome-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alvo.spam@externo.com', name: 'Spam' }),
    }));
    expect(relayAttempt.status).toBe(401);
  });

  it('DATA-3 & DATA-4: bloqueia Mass Assignment (role=admin), menor de 16 anos, SQLi/XSS e fraude de SLA VIP', async () => {
    const privEsc = await registerPost(new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.55' },
      body: JSON.stringify({ email: 'hacker@exemplo.com', password: 'password123', birthDate: '1995-01-01', role: 'admin', isAdmin: true }),
    }));
    expect(privEsc.status).toBe(403);

    const under16 = await registerPost(new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.56' },
      body: JSON.stringify({ email: 'menor@exemplo.com', password: 'password123', birthDate: '2015-05-01' }),
    }));
    expect(under16.status).toBe(403);

    const sqliLead = await leadsPost(new NextRequest('http://localhost:3000/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.57' },
      body: JSON.stringify({ name: "Robert'); DROP TABLE leads;--", email: 'sqli@exemplo.com' }),
    }));
    expect(sqliLead.status).toBe(400);

    const slaSpoof = await supportPost(new NextRequest('http://localhost:3000/api/support', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.58' },
      body: JSON.stringify({
        studentName: 'Visitante',
        studentEmail: 'visitante@exemplo.com',
        message: 'Tentando forjar SLA VIP sem pagar.',
        isPayingOrCommitted: true,
        prioritySla: 'alta_prioridade_1h',
      }),
    }));
    const slaData = await slaSpoof.json();
    expect(slaSpoof.status).toBe(200);
    expect(slaData.ticket.isPayingOrCommitted).toBe(false);
    expect(slaData.ticket.prioritySla).toBe('normal_24h');
  });
});
