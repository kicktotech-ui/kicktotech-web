/**
 * Manual UPI + WhatsApp payment configuration.
 *
 * This is NOT a payment gateway. There is no order/webhook/signature. The UPI
 * ID + WhatsApp number are operational config (not secrets). Environment
 * variables override the confirmed production defaults so registration still
 * works when a hosting environment omits optional payment variables.
 */

export interface PaymentConfig {
  upiId: string;
  payeeName: string;
  amount: number;
  currency: "INR";
  whatsappNumber: string; // digits only, incl. country code (no +)
  note: string;
  messageTemplate: string; // supports {name} {domain} {applicationId} {amount}
}

const DEFAULT_UPI_ID = "kicktotech249958.rzp@rzp@rxairtel";
const DEFAULT_WHATSAPP_NUMBER = "918007400498";

function normalizeWhatsappNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 8 && digits.length <= 15) return digits;
  return "";
}

export function getPaymentConfig(): PaymentConfig {
  const whatsappNumber = normalizeWhatsappNumber(process.env.PAYMENT_WHATSAPP_NUMBER?.trim() || "") || DEFAULT_WHATSAPP_NUMBER;

  return {
    upiId: process.env.PAYMENT_UPI_ID?.trim() || DEFAULT_UPI_ID,
    payeeName: process.env.PAYMENT_PAYEE_NAME?.trim() || "KICK TO TECH",
    amount: Number(process.env.PAYMENT_AMOUNT ?? 449) || 449,
    currency: "INR",
    whatsappNumber,
    note: process.env.PAYMENT_NOTE?.trim() || "KICK TO TECH internship payment",
    messageTemplate:
      process.env.PAYMENT_WHATSAPP_TEMPLATE?.trim() ||
      "Hello, I have completed the certificate payment.\n\nName: {name}\nDomain: {domain}\nApplication ID: {applicationId}\nAmount: ₹{amount}\n\nI am sending my payment proof for verification.",
  };
}

/** Build a standard UPI deep-link URI (upi://pay?...) for QR encoding. */
export function buildUpiUri(cfg: PaymentConfig, opts?: { note?: string }): string {
  const params = new URLSearchParams({
    pa: cfg.upiId,
    pn: cfg.payeeName,
    am: String(cfg.amount),
    cu: cfg.currency,
    tn: opts?.note ?? cfg.note,
  });
  return `upi://pay?${params.toString()}`;
}

/** Build a wa.me deep link with a pre-filled, URL-encoded message. */
export function buildWhatsappUrl(cfg: PaymentConfig, vars: { name: string; domain: string; applicationId: string }): string | null {
  if (!cfg.whatsappNumber) return null;
  const msg = cfg.messageTemplate
    .replaceAll("{name}", vars.name)
    .replaceAll("{domain}", vars.domain)
    .replaceAll("{applicationId}", vars.applicationId)
    .replaceAll("{amount}", String(cfg.amount));
  return `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

/** Public-safe payment view returned to the client (no secrets involved). */
export interface PublicPaymentInfo {
  upiId: string;
  payeeName: string;
  amount: number;
  currency: string;
  upiUri: string;
  whatsappNumber: string;
  whatsappConfigured: boolean;
}

export function publicPaymentInfo(cfg = getPaymentConfig()): PublicPaymentInfo {
  return {
    upiId: cfg.upiId,
    payeeName: cfg.payeeName,
    amount: cfg.amount,
    currency: cfg.currency,
    upiUri: buildUpiUri(cfg),
    whatsappNumber: cfg.whatsappNumber,
    whatsappConfigured: Boolean(cfg.whatsappNumber),
  };
}
