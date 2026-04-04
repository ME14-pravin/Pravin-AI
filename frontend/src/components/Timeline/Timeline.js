import React from 'react';
import { formatDateTime, formatRelativeTime } from '../../utils/formatters';
import './Timeline.css';

const eventIcons = {
  'Order received': (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M8 5V8L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  'KOT printed': (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M4 6V2H12V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M4 12H2V8H14V12H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M4 10H12V14H4V10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  'print failed': (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M10 6L6 10M6 6L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  'complete': (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 14C11.3137 14 14 11.3137 14 8C14 4.68629 11.3137 2 8 2C4.68629 2 2 4.68629 2 8C2 11.3137 4.68629 14 8 14Z" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M5.5 8L7 9.5L10.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  'ignored': (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 2L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M6.5 6.5C5.11929 7.88071 5.11929 10.1193 6.5 11.5C7.88071 12.8807 10.1193 12.8807 11.5 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M4.5 4.5C2.5 6.5 2.5 9.5 4.5 11.5C6.5 13.5 9.5 13.5 11.5 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  'default': (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  )
};

function getEventIcon(event) {
  const eventLower = event.toLowerCase();
  if (eventLower.includes('received')) return eventIcons['Order received'];
  if (eventLower.includes('printed')) return eventIcons['KOT printed'];
  if (eventLower.includes('failed')) return eventIcons['print failed'];
  if (eventLower.includes('complete') || eventLower.includes('delivered')) return eventIcons['complete'];
  if (eventLower.includes('ignored')) return eventIcons['ignored'];
  return eventIcons['default'];
}

function getEventColor(event) {
  const eventLower = event.toLowerCase();
  if (eventLower.includes('failed')) return '#ef4444';
  if (eventLower.includes('complete') || eventLower.includes('delivered')) return '#22c55e';
  if (eventLower.includes('ignored')) return '#94a3b8';
  if (eventLower.includes('printed')) return '#3b82f6';
  return '#64748b';
}

function Timeline({ events, compact = false }) {
  if (!events || events.length === 0) {
    return (
      <div className="timeline-empty">
        <p>No timeline events</p>
      </div>
    );
  }

  const sortedEvents = [...events].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  if (compact) {
    const latestEvent = sortedEvents[0];
    return (
      <div className="timeline-compact">
        <span 
          className="timeline-compact-icon"
          style={{ color: getEventColor(latestEvent.event) }}
        >
          {getEventIcon(latestEvent.event)}
        </span>
        <div className="timeline-compact-content">
          <span className="timeline-compact-event">{latestEvent.event}</span>
          <span className="timeline-compact-time">{formatRelativeTime(latestEvent.timestamp)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="timeline">
      {sortedEvents.map((event, index) => {
        const color = getEventColor(event.event);
        const isLast = index === sortedEvents.length - 1;

        return (
          <div key={index} className="timeline-item">
            <div className="timeline-marker">
              <span 
                className="timeline-icon"
                style={{ color, borderColor: color }}
              >
                {getEventIcon(event.event)}
              </span>
              {!isLast && <div className="timeline-line"></div>}
            </div>
            <div className="timeline-content">
              <div className="timeline-header">
                <span className="timeline-event">{event.event}</span>
                <span className="timeline-time" title={formatDateTime(event.timestamp)}>
                  {formatRelativeTime(event.timestamp)}
                </span>
              </div>
              {event.details && (
                <p className="timeline-details">{event.details}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Timeline;
