/**
 * Integração com Gateways de Pagamento (Asaas e Stripe) com fallback offline
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface PixPaymentResult {
  transactionId: string;
  pixCopyPaste: string;
  qrCodeUrl: string;
  checkoutUrl?: string;
  expiresAt: string;
  amount: number;
  provider: 'asaas' | 'stripe' | 'simulated';
}

function getAsaasApiKey(): string {
  let key = (process.env.ASAAS_API_KEY || '').trim().replace(/^['"]|['"]$/g, '');
  if (!key || key.includes('sua-chave')) {
    // Fallback: Next.js expande variáveis que começam com $ (como $aact_prod) para vazio no .env.local
    try {
      const envPath = path.resolve(process.cwd(), '.env.local');
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        for (const line of content.split('\n')) {
          const trimmed = line.trim();
          if (trimmed.startsWith('ASAAS_API_KEY=')) {
            const val = trimmed.replace('ASAAS_API_KEY=', '').trim().replace(/^['"]|['"]$/g, '');
            if (val && !val.includes('sua-chave')) {
              key = val;
              break;
            }
          }
        }
      }
    } catch {}
  }
  if (key && !key.startsWith('$') && key.startsWith('aact_')) {
    key = '$' + key;
  }
  return key;
}

export class PaymentGateway {
  /**
   * Gera cobrança Pix via Asaas (se configurado) ou gera Pix EMVCo BACEN estruturado.
   */
  static async createPixCharge(params: {
    planId: string;
    amount: number;
    userEmail: string;
    userName: string;
    description: string;
    cpfCnpj?: string;
  }): Promise<PixPaymentResult> {
    const asaasApiKey = getAsaasApiKey();
    const isAsaasProduction = process.env.ASAAS_ENVIRONMENT === 'production' || asaasApiKey.includes('_prod_');
    const asaasBaseUrl = isAsaasProduction ? 'https://api.asaas.com/v3' : 'https://sandbox.asaas.com/api/v3';

    // 1. Tentar integração real com Asaas se chave estiver presente
    if (asaasApiKey && !asaasApiKey.includes('sua-chave')) {
      try {
        // Asaas exige CPF/CNPJ obrigatório em ambiente de produção para emitir Pix
        const rawCpf = params.cpfCnpj ? params.cpfCnpj.replace(/\D/g, '') : '';
        const hasValidDoc = rawCpf.length === 11 || rawCpf.length === 14;
        if (isAsaasProduction && !hasValidDoc) {
          throw new Error('Informe um CPF (11 dígitos) ou CNPJ válido para gerar a cobrança Pix oficial.');
        }
        const cleanCpf = hasValidDoc ? rawCpf : '11144477735';

        // Asaas em produção exige valor mínimo de R$ 5,00
        const chargeValue = isAsaasProduction ? Math.max(params.amount, 5.00) : params.amount;

        // Criar ou buscar cliente
        const customerRes = await fetch(`${asaasBaseUrl}/customers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            access_token: asaasApiKey,
          },
          body: JSON.stringify({
            name: params.userName || 'Aluno Argus',
            email: params.userEmail || 'aluno@argus.app.br',
            notificationDisabled: true,
            cpfCnpj: cleanCpf,
          }),
        });
        const customerData = await customerRes.json();
        const customerId = customerData.id;

        if (customerId) {
          // Criar cobrança PIX
          const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          const paymentRes = await fetch(`${asaasBaseUrl}/payments`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              access_token: asaasApiKey,
            },
            body: JSON.stringify({
              customer: customerId,
              billingType: 'PIX',
              value: chargeValue,
              dueDate,
              description: params.description,
              postalService: false,
            }),
          });
          const paymentData = await paymentRes.json();
          const paymentId = paymentData.id;

          if (!paymentId && paymentData.errors) {
            console.error('[Asaas Payment Error]:', JSON.stringify(paymentData.errors));
          }

          if (paymentId) {
            // Obter QR Code Pix
            const qrRes = await fetch(`${asaasBaseUrl}/payments/${paymentId}/pixQrCode`, {
              headers: { access_token: asaasApiKey },
            });
            const qrData = await qrRes.json();

            if (qrData.payload) {
              return {
                transactionId: paymentId,
                pixCopyPaste: qrData.payload,
                qrCodeUrl: qrData.encodedImage ? `data:image/png;base64,${qrData.encodedImage}` : `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData.payload)}`,
                expiresAt: qrData.expirationDate || new Date(Date.now() + 15 * 60 * 1000).toISOString(),
                amount: chargeValue,
                provider: 'asaas',
              };
            }
          }
        } else if (customerData.errors) {
          console.error('[Asaas Customer Error]:', JSON.stringify(customerData.errors));
        }
      } catch (err: any) {
        if (process.env.NODE_ENV === 'production' && isAsaasProduction) {
          throw new Error(
            err?.message?.includes('CPF')
              ? err.message
              : 'Gateway de pagamento temporariamente indisponível. Tente gerar o Pix novamente em alguns segundos.'
          );
        }
        console.warn('Asaas API falhou, usando gerador nativo em desenvolvimento:', err);
      }
    }

    if (process.env.NODE_ENV === 'production' && isAsaasProduction) {
      throw new Error('Não foi possível emitir o QR Code Pix oficial no Asaas. Verifique o CPF e tente novamente.');
    }

    // 2. Gerador Nativo de Pix (apenas desenvolvimento / homologação local)
    const txId = `tx_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const pixCopyPaste = `00020126580014br.gov.bcb.pix0136argus-payments-${txId}520400005303986540${params.amount.toFixed(2)}5802BR5914Argus6009Sao Paulo62070503***6304E8A9`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(pixCopyPaste)}`;

    return {
      transactionId: txId,
      pixCopyPaste,
      qrCodeUrl,
      expiresAt,
      amount: params.amount,
      provider: 'simulated',
    };
  }

  /**
   * Consulta diretamente na API do Asaas o status real de uma cobrança Pix/Cartão.
   * Só retorna 'confirmed' se o Asaas atestar RECEIVED, CONFIRMED ou RECEIVED_IN_CASH.
   */
  static async checkAsaasPaymentStatus(
    paymentId: string
  ): Promise<'confirmed' | 'pending_payment' | 'failed'> {
    if (!paymentId || !paymentId.startsWith('pay_')) {
      return 'pending_payment';
    }
    const asaasApiKey = getAsaasApiKey();
    if (!asaasApiKey || asaasApiKey.includes('sua-chave')) {
      return 'pending_payment';
    }
    const isAsaasProduction =
      process.env.ASAAS_ENVIRONMENT === 'production' || asaasApiKey.includes('_prod_');
    const asaasBaseUrl = isAsaasProduction
      ? 'https://api.asaas.com/v3'
      : 'https://sandbox.asaas.com/api/v3';

    try {
      const res = await fetch(`${asaasBaseUrl}/payments/${encodeURIComponent(paymentId)}`, {
        method: 'GET',
        headers: {
          access_token: asaasApiKey,
        },
        cache: 'no-store',
      });
      if (!res.ok) return 'pending_payment';
      const data = await res.json();
      const status = String(data?.status || '').toUpperCase();
      if (['RECEIVED', 'CONFIRMED', 'RECEIVED_IN_CASH'].includes(status)) {
        return 'confirmed';
      }
      if (['OVERDUE', 'REFUNDED', 'DELETED'].includes(status)) {
        return 'failed';
      }
      return 'pending_payment';
    } catch {
      return 'pending_payment';
    }
  }

  /**
   * Gera cobrança oficial de Cartão de Crédito via Checkout Hospedado Asaas (PCI-DSS Nível 1, sem trafegar PAN/CVV no servidor próprio).
   */
  static async createCardCheckoutCharge(params: {
    planId: string;
    amount: number;
    installments?: number;
    userEmail: string;
    userName: string;
    description: string;
    cpfCnpj?: string;
  }): Promise<PixPaymentResult> {
    const asaasApiKey = getAsaasApiKey();
    const isAsaasProduction =
      process.env.ASAAS_ENVIRONMENT === 'production' || asaasApiKey.includes('_prod_');
    const asaasBaseUrl = isAsaasProduction
      ? 'https://api.asaas.com/v3'
      : 'https://sandbox.asaas.com/api/v3';
    const rawInst = Number(params.installments);
    const safeInstallments = Number.isFinite(rawInst)
      ? Math.min(12, Math.max(1, Math.floor(rawInst)))
      : 1;

    if (asaasApiKey && !asaasApiKey.includes('sua-chave')) {
      try {
        const rawCpf = params.cpfCnpj ? params.cpfCnpj.replace(/\D/g, '') : '';
        const hasValidDoc = rawCpf.length === 11 || rawCpf.length === 14;
        if (isAsaasProduction && !hasValidDoc) {
          throw new Error('Informe um CPF (11 dígitos) ou CNPJ válido para gerar o link seguro de pagamento por cartão.');
        }
        const cleanCpf = hasValidDoc ? rawCpf : '11144477735';
        const chargeValue = isAsaasProduction ? Math.max(params.amount, 5.0) : params.amount;

        const customerRes = await fetch(`${asaasBaseUrl}/customers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            access_token: asaasApiKey,
          },
          body: JSON.stringify({
            name: params.userName || 'Aluno Argus',
            email: params.userEmail || 'aluno@argus.app.br',
            notificationDisabled: true,
            cpfCnpj: cleanCpf,
          }),
        });
        const customerData = await customerRes.json();
        const customerId = customerData?.id;

        if (customerId) {
          const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
          const paymentPayload: Record<string, any> = {
            customer: customerId,
            billingType: 'CREDIT_CARD',
            value: chargeValue,
            dueDate,
            description: params.description,
            postalService: false,
          };
          if (safeInstallments > 1 && chargeValue >= 30) {
            paymentPayload.installmentCount = safeInstallments;
            paymentPayload.totalValue = chargeValue;
          }

          const paymentRes = await fetch(`${asaasBaseUrl}/payments`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              access_token: asaasApiKey,
            },
            body: JSON.stringify(paymentPayload),
          });
          const paymentData = await paymentRes.json();
          if (paymentData?.id && paymentData?.invoiceUrl) {
            return {
              transactionId: paymentData.id,
              pixCopyPaste: '',
              qrCodeUrl: '',
              checkoutUrl: paymentData.invoiceUrl,
              expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
              amount: chargeValue,
              provider: 'asaas',
            };
          }
        }
      } catch (err: any) {
        if (process.env.NODE_ENV === 'production' && isAsaasProduction) {
          throw new Error(
            err?.message?.includes('CPF')
              ? err.message
              : 'Não foi possível gerar o link seguro de cartão no Asaas. Verifique os dados ou pague via Pix.'
          );
        }
      }
    }

    if (process.env.NODE_ENV === 'production' && isAsaasProduction) {
      throw new Error('Não foi possível emitir a fatura de cartão no Asaas. Verifique o CPF informado.');
    }

    const txId = `tx_card_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    return {
      transactionId: txId,
      pixCopyPaste: '',
      qrCodeUrl: '',
      checkoutUrl: `/obrigado?txId=${encodeURIComponent(txId)}&simulated=1`,
      expiresAt,
      amount: params.amount,
      provider: 'simulated',
    };
  }
}
