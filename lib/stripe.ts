export const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

export function isStripeConfigured(): boolean {
  return STRIPE_PUBLISHABLE_KEY.length > 0 && !STRIPE_PUBLISHABLE_KEY.includes('PLACEHOLDER');
}
