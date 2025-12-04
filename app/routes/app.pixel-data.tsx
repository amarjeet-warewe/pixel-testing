import { useState, useEffect } from "react";
import { usePixel, PixelEvent } from "../utils/pixel";

interface ApiEventData {
  error: string | null;
  data: any;
}

export default function PixelDataPage() {
  const { getEvents, clearEvents, removeEvent } = usePixel();
  const [events, setEvents] = useState<PixelEvent[]>([]);
  const [apiData, setApiData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showApiData, setShowApiData] = useState(false);

  useEffect(() => {
    setEvents(getEvents());
    // Auto-refresh every 2 seconds
    const interval = setInterval(() => {
      setEvents(getEvents());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const refreshEvents = () => {
    setEvents(getEvents());
  };

  const handleClearEvents = () => {
    clearEvents();
    setEvents([]);
  };

  const fetchApiData = async () => {
    setLoading(true);
    setShowApiData(false);
    try {
      const response = await fetch('/api/pixel-analytics');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result: ApiEventData = await response.json();
      
      if (result.error) {
        setApiData({ 
          error: result.error,
          details: result.data?.details || null
        });
      } else {
        setApiData(result);
      }
      setShowApiData(true);
    } catch (error: any) {
      setApiData({ 
        error: error.message || 'Failed to fetch data from Meta Pixel API',
        details: 'Check network connection and ensure access tokens are configured correctly.'
      });
      setShowApiData(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <s-page heading="Pixel Data Viewer">
      <s-section heading="Tracked Events">
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <s-button onClick={refreshEvents}>Refresh Local</s-button>
          <s-button onClick={fetchApiData} disabled={loading}>
            {loading ? 'Loading...' : 'Fetch Real-time Data'}
          </s-button>
          <s-button variant="secondary" onClick={handleClearEvents}>Clear All Events</s-button>
        </div>

        {showApiData && apiData && (
          <div style={{ marginBottom: '24px' }}>
            <s-box>
              <div style={{ padding: '16px' }}>
                <s-heading>Real-time Data from Meta Pixel API</s-heading>
                {apiData.error ? (
                  <div style={{ marginTop: '12px' }}>
                    <div style={{ padding: '12px', backgroundColor: '#f8d7da', borderRadius: '4px', border: '1px solid #f5c6cb', marginBottom: '8px' }}>
                      <div style={{ color: '#721c24', fontWeight: 'bold' }}>
                        <s-text>❌ Error: {apiData.error}</s-text>
                      </div>
                      {apiData.details && (
                        <div style={{ marginTop: '8px', fontSize: '12px' }}>
                          <s-text color="subdued">
                            {apiData.details}
                          </s-text>
                        </div>
                      )}
                    </div>
                    {apiData.data?.details && (
                      <div style={{ padding: '12px', backgroundColor: '#f6f6f7', borderRadius: '4px', marginTop: '8px' }}>
                        <pre style={{ fontSize: '11px', fontFamily: 'monospace', margin: 0 }}>
                          {typeof apiData.data.details === 'string' ? apiData.data.details : JSON.stringify(apiData.data.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : apiData.data ? (
                  <div style={{ marginTop: '12px' }}>
                    <div style={{ padding: '8px', backgroundColor: '#d4edda', borderRadius: '4px', marginBottom: '8px' }}>
                      <div style={{ color: '#155724' }}>
                        <s-text>✅ Successfully fetched data</s-text>
                      </div>
                    </div>
                    <pre style={{
                      backgroundColor: '#f6f6f7',
                      padding: '12px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      overflow: 'auto',
                      maxHeight: '400px'
                    }}>
                      {JSON.stringify(apiData.data, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div style={{ marginTop: '12px' }}>
                    <s-paragraph>No data available</s-paragraph>
                  </div>
                )}
              </div>
            </s-box>
          </div>
        )}

        {events.length === 0 ? (
          <s-paragraph>No pixel events tracked yet. Add events manually on the Analytics page or track them via the Testing page.</s-paragraph>
        ) : (
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            {events.map((event) => (
              <div key={event.id} style={{ marginBottom: '12px' }}>
                <s-box>
                  <div style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <s-heading>{event.event}</s-heading>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <s-text color="subdued">
                          {event.timestamp.toLocaleString()}
                        </s-text>
                        <button 
                          onClick={() => {
                            removeEvent(event.id);
                            refreshEvents();
                          }}
                          style={{ padding: '4px 8px', fontSize: '12px', border: '1px solid #ccc', borderRadius: '4px', background: '#f6f6f7', cursor: 'pointer' }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {event.parameters && Object.keys(event.parameters).length > 0 && (
                      <div>
                        <s-text>Parameters:</s-text>
                        <pre style={{
                          backgroundColor: '#f6f6f7',
                          padding: '8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          marginTop: '4px',
                          overflow: 'auto'
                        }}>
                          {JSON.stringify(event.parameters, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </s-box>
              </div>
            ))}
          </div>
        )}
      </s-section>

      <s-section slot="aside" heading="Pixel Information">
        <s-paragraph>
          This page shows all manually tracked pixel events. Events are stored in memory and sent to Meta Pixel.
        </s-paragraph>
        <s-unordered-list>
          <s-list-item>Event name and timestamp</s-list-item>
          <s-list-item>Parameters passed with the event</s-list-item>
          <s-list-item>Unique event ID for tracking</s-list-item>
          <s-list-item>Events sent to Meta Pixel via fbq()</s-list-item>
        </s-unordered-list>
        <s-paragraph>
          <s-text color="subdued">
            Pixel ID: 2876942005829121
          </s-text>
        </s-paragraph>
        <s-paragraph>
          <s-text color="subdued">
            Note: Local events are stored in memory only. Data persists until page refresh.
          </s-text>
        </s-paragraph>
        <s-paragraph>
          <s-text color="subdued">
            Click "Fetch Real-time Data" to get live data from Meta Pixel API.
          </s-text>
        </s-paragraph>
      </s-section>
    </s-page>
  );
}