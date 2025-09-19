import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe with public key
const stripePublicKey = 'pk_test_51Rno424KKUepe89fs8NqOxRu1JviCJnAVTIVMvWEQGYBZXBJBTUE5tCJZrgqyES323tyIy27n1PBYRoSyKDgZddl00RmlpxTtC';

export const stripe = loadStripe(stripePublicKey);

export interface CheckoutData {
  toolId: string;
  transactionType: 'rent' | 'purchase';
  startDate?: string;
  endDate?: string;
}

export const createCheckoutSession = async (data: CheckoutData, authToken: string): Promise<string> => {
  const response = await fetch('/functions/v1/app_a4b0462bab_create_checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create checkout session: ${error}`);
  }

  const { url } = await response.json();
  return url;
};