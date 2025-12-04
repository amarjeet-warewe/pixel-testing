import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";

import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);

  // eslint-disable-next-line no-undef
  return { apiKey: process.env.SHOPIFY_API_KEY || "" };
};

export default function App() {
  const { apiKey } = useLoaderData<typeof loader>();

  return (
    <AppProvider embedded apiKey={apiKey}>
      <s-app-nav>
        <s-link href="/app">Home</s-link>
        <s-link href="/app/additional">Additional page</s-link>
        <s-link href="/app/products">Products</s-link>
        <s-link href="/app/pixel-data">Pixel Data</s-link>
        <s-link href="/app/analytics">Analytics</s-link>
        <s-link href="/app/testing">Testing</s-link>
        <s-link href="/app/settings">Settings</s-link>
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  const boundaryHeaders = boundary.headers(headersArgs);
  
  // Get existing CSP if any
  const existingCSP = boundaryHeaders['Content-Security-Policy'] || '';
  
  // Allow Shopify to embed the app by setting frame-ancestors
  // Merge with existing CSP if present
  const frameAncestors = "frame-ancestors 'self' https://*.myshopify.com https://admin.shopify.com https://*.shopifycloud.com;";
  const csp = existingCSP 
    ? `${existingCSP} ${frameAncestors}`
    : frameAncestors;
  
  return {
    ...boundaryHeaders,
    // Remove X-Frame-Options (invalid 'ALLOWALL' was causing issues)
    // Use CSP frame-ancestors instead to allow Shopify embedding
    'Content-Security-Policy': csp,
  };
};
