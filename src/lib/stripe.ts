import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2025-02-24.acacia',
});

export const PLANS = {
  MONTHLY: {
    priceId: process.env.STRIPE_PRICE_MONTHLY || 'price_monthly',
    amount: 19,
    currency: 'usd',
    interval: 'month' as const,
    name: 'Premium Mensal',
  },
  ANNUAL: {
    priceId: process.env.STRIPE_PRICE_ANNUAL || 'price_annual',
    amount: 190,
    currency: 'usd',
    interval: 'year' as const,
    name: 'Premium Anual',
  },
};
