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
  console.log(`[${requestId}] Request: ${req.method} ${req.url}`);

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const { toolId, transactionType, startDate, endDate } = await req.json();
    console.log(`[${requestId}] Creating checkout for tool: ${toolId}, type: ${transactionType}`);

    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response('Unauthorized', { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      console.error(`[${requestId}] Auth error:`, authError);
      return new Response('Unauthorized', { status: 401 });
    }

    // Get tool details
    const { data: tool, error: toolError } = await supabase
      .from('app_a4b0462bab_tools')
      .select('*, owner_profile:app_a4b0462bab_user_profiles(*)')
      .eq('id', toolId)
      .single();

    if (toolError || !tool) {
      console.error(`[${requestId}] Tool not found:`, toolError);
      return new Response('Tool not found', { status: 404 });
    }

    // Calculate amount and days
    let amount = 0;
    let days = 1;
    let description = '';

    if (transactionType === 'rent') {
      const start = new Date(startDate);
      const end = new Date(endDate);
      days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      amount = tool.price * days * 100; // Convert to cents
      description = `Rent ${tool.title} for ${days} day(s)`;
    } else {
      amount = tool.sale_price * 100; // Convert to cents
      description = `Purchase ${tool.title}`;
    }

    const serviceFee = Math.round(amount * 0.1); // 10% service fee
    const totalAmount = amount + serviceFee;

    console.log(`[${requestId}] Amount: $${amount/100}, Service Fee: $${serviceFee/100}, Total: $${totalAmount/100}`);

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: tool.title,
              description: description,
              images: tool.image_url ? [tool.image_url] : [],
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Service Fee',
              description: 'ToolShare platform fee',
            },
            unit_amount: serviceFee,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${req.headers.get('origin')}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get('origin')}/tool/${toolId}`,
      metadata: {
        app_id: 'a4b0462bab',
        tool_id: toolId,
        buyer_id: user.id,
        owner_id: tool.owner_id,
        transaction_type: transactionType,
        start_date: startDate || '',
        end_date: endDate || '',
        days: days.toString(),
      },
    });

    console.log(`[${requestId}] Checkout session created: ${session.id}`);

    return new Response(
      JSON.stringify({ url: session.url }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );

  } catch (error) {
    console.error(`[${requestId}] Error:`, error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }
});