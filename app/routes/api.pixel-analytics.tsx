import type { LoaderFunctionArgs } from "react-router";

// Facebook API Tokens
// NOTE: In production, these should be stored in .env file for security
const FACEBOOK_APP_TOKEN = '1751098928884384|jpHXa3bvNvqVzuE5nm5ULJ-PtfY';
const FACEBOOK_USER_TOKEN = 'EAAY4nX2faqABQGUe4IO9VMb9UyeN27sH9ihxTPUKH9Eio22beCVwh75XS1RZAb8OMgyP3vD9d6Da9rQN2aVdbrQ62Wj7QjGPLIDhUn2xUE3OLYZAOOLRX4FIhIuV6PZAd6zjEPEO6kZA8hpp7zUY5B7mGEHgQoZBT2hhxYLLracWh54GIUs11YxZCPqNkZD';

// Fetch pixel analytics from Facebook Graph API
export const loader = async ({ request }: LoaderFunctionArgs) => {
  const pixelId = '2876942005829121';
  // Use environment variables first, fallback to provided tokens
  // User token is preferred for pixel insights API access
  const accessToken = 
    process.env.FACEBOOK_ACCESS_TOKEN || 
    process.env.FACEBOOK_USER_TOKEN ||
    (import.meta as any).env?.VITE_FACEBOOK_ACCESS_TOKEN || 
    (import.meta as any).env?.VITE_FACEBOOK_USER_TOKEN ||
    FACEBOOK_USER_TOKEN; // Fallback to user token (more permissions for pixel data)

  if (!accessToken) {
    return new Response(
      JSON.stringify({
        error: 'Facebook access token not configured',
        data: null
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }

  try {
    // Get pixel insights from Facebook Graph API
    // This provides aggregated analytics data
    const url = new URL(`https://graph.facebook.com/v18.0/${pixelId}/insights`);
    url.searchParams.set('access_token', accessToken);
    url.searchParams.set('metric', 'page_views,add_to_cart,initiate_checkout,purchases');
    url.searchParams.set('period', 'day');
    url.searchParams.set('since', Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000).toString()); // Last 30 days
    url.searchParams.set('until', Math.floor(Date.now() / 1000).toString());

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return new Response(
        JSON.stringify({
          error: 'Failed to fetch pixel analytics',
          details: errorText,
          data: null
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const data = await response.json();
    return new Response(
      JSON.stringify({
        error: null,
        data: data
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({
        error: error.message || 'Unknown error',
        data: null
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
};

