// Pixel tracking utilities
declare global {
  interface Window {
    fbq: any;
  }
}

export interface PixelEvent {
  event: string;
  parameters?: Record<string, any>;
  timestamp: Date;
  id: string;
}

class PixelTracker {
  private events: PixelEvent[] = [];
  private pixelId: string = '2876942005829121'; // Meta Pixel ID from base snippet
  private initialized: boolean = false;

  private initializePixel() {
    if (typeof window === 'undefined' || this.initialized) return;

    if (!window.fbq) {
      // Load the Facebook pixel script
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);

      // Initialize fbq
      window.fbq = window.fbq || function() {
        if (window.fbq.callMethod) {
          window.fbq.callMethod.apply(window.fbq, arguments);
        } else {
          window.fbq.queue = window.fbq.queue || [];
          window.fbq.queue.push(arguments);
        }
      };
      (window as any)._fbq = window.fbq;
      window.fbq.push = window.fbq;
      window.fbq.loaded = true;
      window.fbq.version = '2.0';
      window.fbq.queue = [];
    }

    if (!this.initialized) {
      window.fbq('init', this.pixelId);
      window.fbq('track', 'PageView');
      this.initialized = true;
    }
  }


  async track(event: string, parameters?: Record<string, any>): Promise<{ success: boolean; error?: string; serverError?: any }> {
    try {
      this.initializePixel();

      if (typeof window === 'undefined') {
        return { success: false, error: 'Window object not available' };
      }

      if (!window.fbq) {
        return { success: false, error: 'Meta Pixel (fbq) not initialized. Script may have failed to load.' };
      }

      // Send event directly to Meta Pixel (client-side)
      let clientSuccess = true;
      let clientError: string | undefined;
      try {
        window.fbq('track', event, parameters);
        console.log('Pixel Event Tracked to Meta Pixel (client-side):', event, parameters);
      } catch (fbqError: any) {
        clientSuccess = false;
        clientError = `Failed to post to Meta Pixel: ${fbqError.message || 'Unknown error'}`;
      }

      // Also send to server for server-side tracking
      let serverSuccess = true;
      let serverError: any = undefined;
      try {
        const serverResponse = await fetch('/api/pixel-track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            event,
            parameters,
            pixelId: this.pixelId
          })
        });

        const serverResult = await serverResponse.json();
        if (!serverResult.success) {
          serverSuccess = false;
          serverError = serverResult;
        } else {
          console.log('Pixel Event sent to server successfully:', serverResult);
        }
      } catch (serverErr: any) {
        serverSuccess = false;
        serverError = {
          error: serverErr.message || 'Failed to send to server',
          details: 'Network error or server unavailable'
        };
      }

      // Store event for manual viewing (in-memory only)
      const pixelEvent: PixelEvent = {
        event,
        parameters,
        timestamp: new Date(),
        id: Math.random().toString(36).substr(2, 9)
      };
      this.events.push(pixelEvent);

      // Return combined result
      if (!clientSuccess && !serverSuccess) {
        return { 
          success: false, 
          error: `Client: ${clientError}. Server: ${serverError?.error || 'Unknown error'}`,
          serverError 
        };
      } else if (!serverSuccess) {
        return { 
          success: true, // Client succeeded
          error: `Server-side tracking failed: ${serverError?.error || 'Unknown error'}`,
          serverError 
        };
      } else if (!clientSuccess) {
        return { 
          success: false, 
          error: clientError 
        };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Unknown error tracking event' };
    }
  }

  async trackCustom(event: string, parameters?: Record<string, any>): Promise<{ success: boolean; error?: string; serverError?: any }> {
    try {
      this.initializePixel();

      if (typeof window === 'undefined') {
        return { success: false, error: 'Window object not available' };
      }

      if (!window.fbq) {
        return { success: false, error: 'Meta Pixel (fbq) not initialized. Script may have failed to load.' };
      }

      // Send custom event directly to Meta Pixel (client-side)
      let clientSuccess = true;
      let clientError: string | undefined;
      try {
        window.fbq('trackCustom', event, parameters);
        console.log('Custom Pixel Event Tracked to Meta Pixel (client-side):', event, parameters);
      } catch (fbqError: any) {
        clientSuccess = false;
        clientError = `Failed to post to Meta Pixel: ${fbqError.message || 'Unknown error'}`;
      }

      // Also send to server for server-side tracking
      let serverSuccess = true;
      let serverError: any = undefined;
      try {
        const serverResponse = await fetch('/api/pixel-track', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            event: `Custom: ${event}`,
            parameters,
            pixelId: this.pixelId
          })
        });

        const serverResult = await serverResponse.json();
        if (!serverResult.success) {
          serverSuccess = false;
          serverError = serverResult;
        } else {
          console.log('Custom Pixel Event sent to server successfully:', serverResult);
        }
      } catch (serverErr: any) {
        serverSuccess = false;
        serverError = {
          error: serverErr.message || 'Failed to send to server',
          details: 'Network error or server unavailable'
        };
      }

      // Store event for manual viewing (in-memory only)
      const pixelEvent: PixelEvent = {
        event: `Custom: ${event}`,
        parameters,
        timestamp: new Date(),
        id: Math.random().toString(36).substr(2, 9)
      };
      this.events.push(pixelEvent);

      // Return combined result
      if (!clientSuccess && !serverSuccess) {
        return { 
          success: false, 
          error: `Client: ${clientError}. Server: ${serverError?.error || 'Unknown error'}`,
          serverError 
        };
      } else if (!serverSuccess) {
        return { 
          success: true, // Client succeeded
          error: `Server-side tracking failed: ${serverError?.error || 'Unknown error'}`,
          serverError 
        };
      } else if (!clientSuccess) {
        return { 
          success: false, 
          error: clientError 
        };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Unknown error tracking custom event' };
    }
  }

  // Manual data management
  getEvents(): PixelEvent[] {
    return [...this.events].reverse(); // Most recent first
  }

  addEvent(event: string, parameters?: Record<string, any>) {
    const pixelEvent: PixelEvent = {
      event,
      parameters,
      timestamp: new Date(),
      id: Math.random().toString(36).substr(2, 9)
    };
    this.events.push(pixelEvent);
    return pixelEvent;
  }

  clearEvents() {
    this.events = [];
  }

  removeEvent(id: string) {
    this.events = this.events.filter(e => e.id !== id);
  }
}

export const pixelTracker = new PixelTracker();

// React hook for pixel tracking
export const usePixel = () => {
  return {
    track: (event: string, parameters?: Record<string, any>) => pixelTracker.track(event, parameters),
    trackCustom: (event: string, parameters?: Record<string, any>) => pixelTracker.trackCustom(event, parameters),
    getEvents: () => pixelTracker.getEvents(),
    addEvent: (event: string, parameters?: Record<string, any>) => pixelTracker.addEvent(event, parameters),
    clearEvents: () => pixelTracker.clearEvents(),
    removeEvent: (id: string) => pixelTracker.removeEvent(id)
  };
};