import { useState, useEffect } from "react";
import { usePixel, PixelEvent } from "../utils/pixel";

interface EventStats {
  total: number;
  byType: Record<string, number>;
  byDate: Record<string, number>;
  recent: PixelEvent[];
}

export default function AnalyticsPage() {
  const { getEvents, addEvent, clearEvents } = usePixel();
  const [stats, setStats] = useState<EventStats>({
    total: 0,
    byType: {},
    byDate: {},
    recent: []
  });
  const [manualEventName, setManualEventName] = useState("");
  const [manualParams, setManualParams] = useState("");
  const [error, setError] = useState<string | null>(null);

  const calculateStats = () => {
    const events = getEvents();
    const byType: Record<string, number> = {};
    const byDate: Record<string, number> = {};
    const recent = events.slice(0, 10); // Last 10 events

    events.forEach(event => {
      // Count by event type
      byType[event.event] = (byType[event.event] || 0) + 1;

      // Count by date
      const date = event.timestamp.toDateString();
      byDate[date] = (byDate[date] || 0) + 1;
    });

    setStats({
      total: events.length,
      byType,
      byDate,
      recent
    });
  };

  const handleAddManualEvent = () => {
    setError(null);
    
    if (!manualEventName.trim()) {
      setError("Event name is required");
      setTimeout(() => setError(null), 5000);
      return;
    }

    let params = {};
    if (manualParams.trim()) {
      try {
        params = JSON.parse(manualParams);
      } catch (e) {
        setError("Invalid JSON in parameters. Please check your JSON syntax.");
        setTimeout(() => setError(null), 5000);
        return;
      }
    }

    try {
      addEvent(manualEventName, params);
      setManualEventName("");
      setManualParams("");
      calculateStats();
    } catch (e: any) {
      setError(`Failed to add event: ${e.message || 'Unknown error'}`);
      setTimeout(() => setError(null), 5000);
    }
  };

  useEffect(() => {
    calculateStats();
    // Refresh stats every 2 seconds to show new events
    const interval = setInterval(calculateStats, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <s-page heading="Analytics Dashboard">
      <s-section heading="Manual Data Entry">
        <s-paragraph>Add events manually to track and view in analytics.</s-paragraph>
        {error && (
          <div style={{ marginBottom: '16px' }}>
            <s-box>
              <div style={{ padding: '12px', backgroundColor: '#f8d7da', borderRadius: '4px', border: '1px solid #f5c6cb' }}>
                <div style={{ color: '#721c24', fontWeight: 'bold' }}>
                  <s-text>❌ Error: {error}</s-text>
                </div>
              </div>
            </s-box>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '500px', marginBottom: '24px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Event Name</label>
            <input
              type="text"
              value={manualEventName}
              onChange={(e) => setManualEventName(e.target.value)}
              placeholder="e.g., PageView, AddToCart, Purchase"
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
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>Parameters (JSON, optional)</label>
            <textarea
              value={manualParams}
              onChange={(e) => setManualParams(e.target.value)}
              placeholder='{"value": 100, "currency": "USD"}'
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
          <div style={{ display: 'flex', gap: '12px' }}>
            <s-button onClick={handleAddManualEvent} disabled={!manualEventName.trim()}>
              Add Event
            </s-button>
            <s-button variant="secondary" onClick={() => { clearEvents(); calculateStats(); }}>
              Clear All
            </s-button>
            <s-button onClick={calculateStats}>Refresh</s-button>
          </div>
        </div>
      </s-section>

      <s-section heading="Overview">
        <s-stack direction="inline" gap="large">
          <s-box>
            <div style={{ padding: '16px', textAlign: 'center' }}>
              <s-heading>{stats.total}</s-heading>
              <s-text color="subdued">Total Events</s-text>
            </div>
          </s-box>
          <s-box>
            <div style={{ padding: '16px', textAlign: 'center' }}>
              <s-heading>{Object.keys(stats.byType).length}</s-heading>
              <s-text color="subdued">Event Types</s-text>
            </div>
          </s-box>
          <s-box>
            <div style={{ padding: '16px', textAlign: 'center' }}>
              <s-heading>{Object.keys(stats.byDate).length}</s-heading>
              <s-text color="subdued">Active Days</s-text>
            </div>
          </s-box>
        </s-stack>
      </s-section>

      <s-section heading="Events by Type">
        {Object.keys(stats.byType).length === 0 ? (
          <s-paragraph>No events tracked yet.</s-paragraph>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {Object.entries(stats.byType)
              .sort(([,a], [,b]) => b - a)
              .map(([eventType, count]) => (
                <s-box key={eventType}>
                  <div style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <s-text>{eventType}</s-text>
                    <s-text color="subdued">{count}</s-text>
                  </div>
                </s-box>
              ))}
          </div>
        )}
      </s-section>

      <s-section heading="Events by Date">
        {Object.keys(stats.byDate).length === 0 ? (
          <s-paragraph>No events tracked yet.</s-paragraph>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {Object.entries(stats.byDate)
              .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
              .map(([date, count]) => (
                <s-box key={date}>
                  <div style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <s-text>{date}</s-text>
                    <s-text color="subdued">{count} event(s)</s-text>
                  </div>
                </s-box>
              ))}
          </div>
        )}
      </s-section>

      <s-section heading="Recent Activity">
        {stats.recent.length === 0 ? (
          <s-paragraph>No recent events.</s-paragraph>
        ) : (
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {stats.recent.map((event) => (
              <div key={event.id} style={{ marginBottom: '8px' }}>
                <s-box>
                  <div style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <s-text>{event.event}</s-text>
                      <s-text color="subdued">
                        {event.timestamp.toLocaleString()}
                      </s-text>
                    </div>
                    {event.parameters && Object.keys(event.parameters).length > 0 && (
                      <div style={{ fontSize: '12px', marginTop: '4px' }}>
                        <s-text color="subdued">
                          {JSON.stringify(event.parameters)}
                        </s-text>
                      </div>
                    )}
                  </div>
                </s-box>
              </div>
            ))}
          </div>
        )}
      </s-section>

      <s-section slot="aside" heading="Analytics Information">
        <s-paragraph>
          This dashboard provides insights into your Meta Pixel tracking activity.
          All events are tracked client-side using Facebook's Meta Pixel.
        </s-paragraph>
        <s-unordered-list>
          <s-list-item>Total events tracked</s-list-item>
          <s-list-item>Breakdown by event type</s-list-item>
          <s-list-item>Recent activity summary</s-list-item>
          <s-list-item>Events by date</s-list-item>
        </s-unordered-list>
        <s-paragraph>
          <s-text color="subdued">
            Analytics auto-refresh every 2 seconds. Add events manually or track them via the Testing page.
          </s-text>
        </s-paragraph>
        <s-paragraph>
          <s-text color="subdued">
            Events are stored in memory and sent to Meta Pixel. Data persists until page refresh.
          </s-text>
        </s-paragraph>
        <s-paragraph>
          <s-text color="subdued">
            Pixel ID: 2876942005829121
          </s-text>
        </s-paragraph>
      </s-section>
    </s-page>
  );
}