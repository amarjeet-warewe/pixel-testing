import { useState } from "react";
import { usePixel } from "../utils/pixel";

export default function TestingPage() {
  const { track, trackCustom } = usePixel();
  const [customEventName, setCustomEventName] = useState("");
  const [customParams, setCustomParams] = useState("");
  const [lastTracked, setLastTracked] = useState<{ event: string; time: Date; success: boolean; error?: string; serverError?: any } | null>(null);

  const handleTrackEvent = async (eventName: string, parameters?: Record<string, any>) => {
    const result = await track(eventName, parameters);
    setLastTracked({ 
      event: eventName, 
      time: new Date(),
      success: result.success,
      error: result.error,
      serverError: result.serverError
    });
    // Clear message after 8 seconds (longer for server errors)
    setTimeout(() => setLastTracked(null), 8000);
  };

  const handleTrackCustomEvent = async () => {
    if (!customEventName.trim()) return;

    let params = {};
    if (customParams.trim()) {
      try {
        params = JSON.parse(customParams);
      } catch (e) {
        setLastTracked({ 
          event: customEventName, 
          time: new Date(),
          success: false,
          error: "Invalid JSON in parameters"
        });
        setTimeout(() => setLastTracked(null), 5000);
        return;
      }
    }

    const result = await trackCustom(customEventName, params);
    setLastTracked({ 
      event: `Custom: ${customEventName}`, 
      time: new Date(),
      success: result.success,
      error: result.error,
      serverError: result.serverError
    });
    setCustomEventName("");
    setCustomParams("");
    // Clear message after 8 seconds (longer for server errors)
    setTimeout(() => setLastTracked(null), 8000);
  };

  return (
    <s-page heading="Pixel Testing">
      {lastTracked && (
        <div style={{ marginBottom: '16px' }}>
          <s-box>
            <div style={{ 
              padding: '12px', 
              backgroundColor: lastTracked.success ? '#d4edda' : '#f8d7da', 
              borderRadius: '4px',
              border: `1px solid ${lastTracked.success ? '#c3e6cb' : '#f5c6cb'}`
            }}>
              {lastTracked.success ? (
                <s-text>
                  ✅ Event "{lastTracked.event}" posted to Meta Pixel at {lastTracked.time.toLocaleTimeString()}
                </s-text>
              ) : (
                <div>
                  <div style={{ color: '#721c24', fontWeight: 'bold' }}>
                    <s-text>❌ Failed to post event "{lastTracked.event}"</s-text>
                  </div>
                  {lastTracked.error && (
                    <div style={{ marginTop: '8px', fontSize: '12px' }}>
                      <s-text color="subdued">
                        Error: {lastTracked.error}
                      </s-text>
                    </div>
                  )}
                  {lastTracked.serverError && (
                    <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#fff3cd', borderRadius: '4px', fontSize: '11px' }}>
                      <s-text color="subdued">
                        <strong>Server Error Details:</strong><br/>
                        {lastTracked.serverError.error || 'Unknown server error'}<br/>
                        {lastTracked.serverError.details && (
                          <span style={{ fontFamily: 'monospace' }}>
                            {typeof lastTracked.serverError.details === 'string' 
                              ? lastTracked.serverError.details 
                              : JSON.stringify(lastTracked.serverError.details, null, 2)}
                          </span>
                        )}
                      </s-text>
                    </div>
                  )}
                </div>
              )}
            </div>
          </s-box>
        </div>
      )}
      <s-section heading="Standard Events">
        <s-paragraph>Test standard Meta Pixel events by clicking the buttons below. Events will be posted to Meta Pixel and stored locally.</s-paragraph>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '24px' }}>
          <s-button onClick={() => handleTrackEvent('ViewContent')}>View Content</s-button>
          <s-button onClick={() => handleTrackEvent('AddToCart')}>Add to Cart</s-button>
          <s-button onClick={() => handleTrackEvent('InitiateCheckout')}>Initiate Checkout</s-button>
          <s-button onClick={() => handleTrackEvent('Purchase', { value: 99.99, currency: 'USD' })}>Purchase</s-button>
          <s-button onClick={() => handleTrackEvent('Lead')}>Lead</s-button>
          <s-button onClick={() => handleTrackEvent('CompleteRegistration')}>Complete Registration</s-button>
          <s-button onClick={() => handleTrackEvent('Search')}>Search</s-button>
          <s-button onClick={() => handleTrackEvent('Contact')}>Contact</s-button>
        </div>
      </s-section>

      <s-section heading="E-commerce Events">
        <s-paragraph>Test e-commerce specific events.</s-paragraph>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '24px' }}>
          <s-button onClick={() => handleTrackEvent('AddToWishlist')}>Add to Wishlist</s-button>
          <s-button onClick={() => handleTrackEvent('ViewCategory')}>View Category</s-button>
          <s-button onClick={() => handleTrackEvent('ViewProduct', { product_id: '12345' })}>View Product</s-button>
          <s-button onClick={() => handleTrackEvent('AddPaymentInfo')}>Add Payment Info</s-button>
          <s-button onClick={() => handleTrackEvent('FindLocation')}>Find Location</s-button>
          <s-button onClick={() => handleTrackEvent('Schedule')}>Schedule</s-button>
          <s-button onClick={() => handleTrackEvent('StartTrial')}>Start Trial</s-button>
          <s-button onClick={() => handleTrackEvent('Subscribe')}>Subscribe</s-button>
        </div>
      </s-section>

      <s-section heading="Custom Events">
        <s-paragraph>Create and test custom pixel events.</s-paragraph>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '400px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Event Name</label>
            <input
              type="text"
              value={customEventName}
              onChange={(e) => setCustomEventName(e.target.value)}
              placeholder="Enter custom event name"
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Parameters (JSON)</label>
            <textarea
              value={customParams}
              onChange={(e) => setCustomParams(e.target.value)}
              placeholder='{"key": "value"}'
              rows={3}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '14px',
                fontFamily: 'monospace'
              }}
            />
          </div>

          <s-button onClick={handleTrackCustomEvent} disabled={!customEventName.trim()}>
            Track Custom Event
          </s-button>
        </div>
      </s-section>

      <s-section slot="aside" heading="Testing Information">
        <s-paragraph>
          Use this page to test Meta Pixel tracking functionality. Each button click will:
        </s-paragraph>
        <s-unordered-list>
          <s-list-item>Send the event to Meta Pixel (client-side via fbq)</s-list-item>
          <s-list-item>Store the event locally for viewing</s-list-item>
          <s-list-item>Display success confirmation</s-list-item>
          <s-list-item>View events on Pixel Data page</s-list-item>
        </s-unordered-list>

        <s-paragraph>
          Check the Pixel Data Viewer page to see all tracked events.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}