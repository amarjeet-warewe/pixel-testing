import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";

if (import.meta.env.DEV && typeof window !== "undefined") {
  // Suppress Shopify's SendBeacon errors - must run immediately
  (function() {
    // Suppress from error events (capture phase for early interception)
    window.addEventListener("error", (event) => {
      const message = event.message || '';
      const stack = event.error?.stack || '';
      if (message.includes("SendBeacon failed") || 
          stack.includes("SendBeacon failed") ||
          stack.includes("cdn.shopify.com") && stack.includes("context-slice-metrics")) {
        event.stopImmediatePropagation();
        event.preventDefault();
        return false;
      }
    }, true); // Use capture phase

    // Suppress from unhandled promise rejections
    window.addEventListener("unhandledrejection", (event) => {
      const reason = event.reason;
      const reasonStr = typeof reason === 'string' ? reason : 
                       (reason?.message || reason?.stack || JSON.stringify(reason || ''));
      if (reasonStr.includes("SendBeacon failed") || 
          (reasonStr.includes("cdn.shopify.com") && reasonStr.includes("SendBeacon"))) {
        event.preventDefault();
        return false;
      }
    });

    // Suppress from console.error (most important - this is how Shopify logs it)
    const originalConsoleError = console.error;
    console.error = function(...args: any[]) {
      const errorString = args.map(arg => {
        if (typeof arg === 'string') return arg;
        if (arg?.message) return arg.message;
        if (arg?.stack) return arg.stack;
        try {
          return JSON.stringify(arg);
        } catch {
          return String(arg);
        }
      }).join(' ');
      
      // Check for SendBeacon errors in message, stack, or Shopify CDN references
      if (errorString.includes("SendBeacon failed") || 
          (errorString.includes("cdn.shopify.com") && 
           (errorString.includes("context-slice-metrics") || errorString.includes("SendBeacon")))) {
        // Silently ignore Shopify's SendBeacon errors
        return;
      }
      
      // Call original console.error for all other errors
      originalConsoleError.apply(console, args);
    };

    // Also suppress from console.warn (sometimes errors are logged as warnings)
    const originalConsoleWarn = console.warn;
    console.warn = function(...args: any[]) {
      const warnString = args.map(arg => {
        if (typeof arg === 'string') return arg;
        if (arg?.message) return arg.message;
        if (arg?.stack) return arg.stack;
        try {
          return JSON.stringify(arg);
        } catch {
          return String(arg);
        }
      }).join(' ');
      
      if (warnString.includes("SendBeacon failed") || 
          (warnString.includes("cdn.shopify.com") && warnString.includes("SendBeacon"))) {
        return;
      }
      
      originalConsoleWarn.apply(console, args);
    };
  })();
}

export default function App() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="preconnect" href="https://cdn.shopify.com/" />
        <link
          rel="stylesheet"
          href="https://cdn.shopify.com/static/fonts/inter/v4/styles.css"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
