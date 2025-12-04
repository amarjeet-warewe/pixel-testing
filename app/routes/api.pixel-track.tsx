import type { ActionFunctionArgs } from "react-router";

// Server endpoint to receive pixel events
export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await request.json();
    const { event, parameters, pixelId } = body;

    if (!event) {
      return new Response(
        JSON.stringify({ error: 'Event name is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get access token
    const accessToken = 
      process.env.FACEBOOK_ACCESS_TOKEN || 
      process.env.FACEBOOK_USER_TOKEN ||
      (import.meta as any).env?.VITE_FACEBOOK_ACCESS_TOKEN || 
      (import.meta as any).env?.VITE_FACEBOOK_USER_TOKEN ||
      'EAAY4nX2faqABQGUe4IO9VMb9UyeN27sH9ihxTPUKH9Eio22beCVwh75XS1RZAb8OMgyP3vD9d6Da9rQN2aVdbrQ62Wj7QjGPLIDhUn2xUE3OLYZAOOLRX4FIhIuV6PZAd6zjEPEO6kZA8hpp7zUY5B7mGEHgQoZBT2hhxYLLracWh54GIUs11YxZCPqNkZD';

    const pixelIdToUse = pixelId || '2876942005829121';

    // Send to Facebook Conversions API
    const userData = {
      client_user_agent: request.headers.get('user-agent') || '',
      fbc: '',
      fbp: ''
    };

    const payload = {
      data: [
        {
          event_name: event,
          event_time: Math.floor(Date.now() / 1000),
          event_source_url: request.headers.get('referer') || '',
          action_source: 'website',
          user_data: userData,
          custom_data: parameters || {}
        }
      ],
      access_token: accessToken
    };

    const response = await fetch(`https://graph.facebook.com/v18.0/${pixelIdToUse}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: { message: errorText } };
      }

      return new Response(
        JSON.stringify({
          success: false,
          error: errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`,
          details: errorData
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const responseData = await response.json();

    return new Response(
      JSON.stringify({
        success: true,
        data: responseData,
        message: 'Event sent to Meta Pixel successfully'
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Unknown error occurred',
        details: error.stack
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
};



