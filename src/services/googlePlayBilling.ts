import type { ShopPackDef } from '../types/game';

/**
 * Official Google Play Billing product IDs (SKUs) for Google Play Console.
 * Create matching Managed Products (one-time non-consumables) in Google Play Console
 * when releasing on the Play Store.
 */
export const GOOGLE_PLAY_PAYMENT_METHOD_URI = 'https://play.google.com/billing';

export const PLAY_STORE_SKUS: Record<ShopPackDef['id'], string> = {
  pack_instrumentos: 'pack_instrumentos',
  pack_escenario: 'pack_escenario',
  pack_completo: 'pack_completo',
  pack_cumpleanos: 'pack_cumpleanos',
  pack_navidad: 'pack_navidad',
  pack_primavera: 'pack_primavera',
};

export type GooglePlayMethodOption = {
  id: 'google_pay' | 'card' | 'paypal' | 'play_balance' | 'carrier';
  label: string;
  subtitle: string;
};

/**
 * Payment methods supported natively through Google Play Billing
 * (compliant with Google Play Payments & Families policies).
 */
export const GOOGLE_PLAY_SUPPORTED_METHODS: GooglePlayMethodOption[] = [
  {
    id: 'google_pay',
    label: 'Google Pay',
    subtitle: 'Pago rápido protegido con tu cuenta de Google',
  },
  {
    id: 'card',
    label: 'Tarjeta de crédito o débito',
    subtitle: 'Visa, Mastercard y otras aceptadas en Google Play',
  },
  {
    id: 'play_balance',
    label: 'Saldo / Tarjeta de regalo Google Play',
    subtitle: 'Usa tu saldo prepagado de Play Store',
  },
  {
    id: 'paypal',
    label: 'PayPal',
    subtitle: 'Disponible según tu país en Google Play',
  },
  {
    id: 'carrier',
    label: 'Facturación de operadora',
    subtitle: 'Cargo a tu plan móvil (según país y operadora)',
  },
];

interface DigitalGoodsItemDetails {
  itemId: string;
  title: string;
  description?: string;
  price?: {
    currency: string;
    value: string;
  };
}

interface DigitalGoodsPurchaseDetails {
  itemId: string;
  purchaseToken: string;
}

interface DigitalGoodsService {
  getDetails: (itemIds: string[]) => Promise<DigitalGoodsItemDetails[]>;
  listPurchases: () => Promise<DigitalGoodsPurchaseDetails[]>;
  consume?: (purchaseToken: string) => Promise<void>;
}

declare global {
  interface Window {
    getDigitalGoodsService?: (paymentMethod: string) => Promise<DigitalGoodsService | null>;
  }
}

export type PurchaseResult =
  | { status: 'success'; mode: 'google_play' | 'sandbox'; purchaseToken?: string }
  | { status: 'cancelled' }
  | { status: 'unavailable' }
  | { status: 'error'; message: string };

let cachedService: DigitalGoodsService | null | undefined;

export async function getPlayBillingService(): Promise<DigitalGoodsService | null> {
  if (typeof window === 'undefined' || typeof window.getDigitalGoodsService !== 'function') {
    return null;
  }
  if (cachedService !== undefined) {
    return cachedService;
  }
  try {
    const service = await window.getDigitalGoodsService(GOOGLE_PLAY_PAYMENT_METHOD_URI);
    cachedService = service;
    return service;
  } catch {
    cachedService = null;
    return null;
  }
}

export async function isGooglePlayBillingAvailable(): Promise<boolean> {
  const service = await getPlayBillingService();
  return service !== null;
}

/**
 * Initiates a Google Play Billing purchase via the W3C Payment Request API
 * (standard bridge for Android Trusted Web Activity / PWABuilder apps).
 * Falls back cleanly to 'unavailable' when opened in a regular web browser.
 */
export async function purchaseWithGooglePlay(
  packId: ShopPackDef['id'],
  itemTitle: string,
  priceUsd: number
): Promise<PurchaseResult> {
  const sku = PLAY_STORE_SKUS[packId];

  try {
    const service = await getPlayBillingService();
    if (!service || typeof window.PaymentRequest === 'undefined') {
      return { status: 'unavailable' };
    }

    const details = await service.getDetails([sku]);
    const item = details[0];
    const currency = item?.price?.currency ?? 'USD';
    const value = item?.price?.value ?? priceUsd.toFixed(2);

    const request = new window.PaymentRequest(
      [
        {
          supportedMethods: GOOGLE_PLAY_PAYMENT_METHOD_URI,
          data: { sku },
        },
      ],
      {
        total: {
          label: item?.title ?? itemTitle,
          amount: { currency, value },
        },
      }
    );

    const response = await request.show();
    const token = (response.details as { purchaseToken?: string } | undefined)?.purchaseToken;
    await response.complete('success');

    return {
      status: 'success',
      mode: 'google_play',
      purchaseToken: token,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { status: 'cancelled' };
    }
    return {
      status: 'error',
      message: err instanceof Error ? err.message : 'No se pudo completar el pago en Google Play.',
    };
  }
}

/**
 * Restores previously purchased non-consumable packs from Google Play Billing.
 * Required by Google Play Payments policy.
 */
export async function restoreGooglePlayPurchases(): Promise<{
  available: boolean;
  packIds: ShopPackDef['id'][];
}> {
  const service = await getPlayBillingService();
  if (!service) {
    return { available: false, packIds: [] };
  }
  try {
    const purchases = await service.listPurchases();
    const validIds = Object.keys(PLAY_STORE_SKUS) as ShopPackDef['id'][];
    const restored = purchases
      .map((p) => p.itemId)
      .filter((id): id is ShopPackDef['id'] => validIds.includes(id as ShopPackDef['id']));
    return { available: true, packIds: restored };
  } catch {
    return { available: false, packIds: [] };
  }
}
