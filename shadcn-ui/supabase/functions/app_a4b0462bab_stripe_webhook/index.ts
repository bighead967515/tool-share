import { createClient } from 'npm:@supabase/supabase-js@2';
import Stripe from 'npm:stripe@12.0.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, {
  apiVersion: '2023-10-16',
});

Deno.serve(async (req) => {
  const requestId = crypto.randomUUID();
  console.log(`[${requestId}] Webhook received: ${req.method}`);

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');
    
    if (!signature) {
      console.error(`[${requestId}] No Stripe signature found`);
      return new Response('No signature', { status: 400 });
    }

    // Verify webhook signature
    const webhookSecret = Deno.env.get('APP_a4b0462bab_STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      console.error(`[${requestId}] No webhook secret configured`);
      return new Response('Webhook secret not configured', { status: 500 });
    }

    const event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      webhookSecret,
      undefined,
      Stripe.createSubtleCryptoProvider()
    );

    console.log(`[${requestId}] Event type: ${event.type}`);

    // Validate app_id from metadata
    if (event.data.object.metadata?.app_id !== 'a4b0462bab') {
      console.log(`[${requestId}] Event for different app, skipping`);
      return new Response('received', { status: 200 });
    }

    // Handle successful payment
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const metadata = session.metadata!;

      console.log(`[${requestId}] Processing successful payment for tool: ${metadata.tool_id}`);

      // Calculate service fee (10% of subtotal)
      const totalAmount = session.amount_total! / 100; // Convert from cents
      const serviceFee = Math.round(totalAmount * 0.1 * 100) / 100; // 10% service fee

      // Create transaction record
      const { error: transactionError } = await supabase
        .from('app_a4b0462bab_transactions')
        .insert({
          tool_id: metadata.tool_id,
          borrower_id: metadata.buyer_id,
          owner_id: metadata.owner_id,
          transaction_type: metadata.transaction_type,
          status: 'approved',
          start_date: metadata.start_date || null,
          end_date: metadata.end_date || null,
          total_amount: totalAmount,
          service_fee: serviceFee,
        });

      if (transactionError) {
        console.error(`[${requestId}] Error creating transaction:`, transactionError);
        return new Response('Database error', { status: 500 });
      }

      // If it's a sale, mark tool as unavailable
      if (metadata.transaction_type === 'purchase') {
        const { error: toolError } = await supabase
          .from('app_a4b0462bab_tools')
          .update({ available: false })
          .eq('id', metadata.tool_id);

        if (toolError) {
          console.error(`[${requestId}] Error updating tool availability:`, toolError);
        }
      }

      console.log(`[${requestId}] Transaction created successfully`);
    }

    return new Response('received', { status: 200 });

  } catch (error) {
    console.error(`[${requestId}] Webhook error:`, error);
    return new Response('Webhook error', { status: 500 });
  }
});