import type { CalendarEvent } from "@/types";

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const isToday =
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate();

  const isTomorrow =
    date.getFullYear() === tomorrow.getFullYear() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getDate() === tomorrow.getDate();

  if (isToday) return "Today";
  if (isTomorrow) return "Tomorrow";

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `${dayNames[date.getDay()]}, ${MONTHS_SHORT[m - 1]} ${d}`;
}

function formatTime(start?: string, end?: string): string {
  if (!start) return "All day";
  if (end) return `${start} – ${end}`;
  return start;
}

function getColorVar(color: string): string {
  const colorMap: Record<string, string> = {
    rose: "var(--color-rose)",
    sky: "var(--color-sky)",
    amber: "var(--color-amber)",
    violet: "var(--color-violet)",
    emerald: "var(--color-emerald)",
    slate: "var(--color-slate)",
  };
  return colorMap[color] || colorMap.sky;
}

export default function UpcomingSidebar({
  events,
}: {
  events: CalendarEvent[];
}) {
  // Group events by date
  const grouped: Record<string, CalendarEvent[]> = {};
  events.forEach((ev) => {
    if (!grouped[ev.date]) grouped[ev.date] = [];
    grouped[ev.date].push(ev);
  });

  const dateKeys = Object.keys(grouped).sort();

  return (
    <aside className="sidebar">
      <div className="sidebar-card">
        <div className="sidebar-header">
          <h2 className="sidebar-title">Upcoming</h2>
          <p className="sidebar-subtitle">
            {events.length} event{events.length !== 1 ? "s" : ""} coming up
          </p>
        </div>

        <div className="sidebar-list">
          {dateKeys.length === 0 ? (
            <div className="sidebar-empty">
              <div className="sidebar-empty-icon">📅</div>
              <p className="sidebar-empty-text">
                No upcoming events.<br />
                Click a day to add one!
              </p>
            </div>
          ) : (
            dateKeys.map((dateStr) => (
              <div key={dateStr} className="sidebar-date-group">
                <div className="sidebar-date-label">
                  {formatDateLabel(dateStr)}
                </div>
                {grouped[dateStr].map((ev) => (
                  <div key={ev._id} className="sidebar-event" id={`sidebar-event-${ev._id}`}>
                    <div
                      className="sidebar-event-color"
                      style={{ background: getColorVar(ev.color) }}
                    />
                    <div className="sidebar-event-info">
                      <div className="sidebar-event-title">{ev.title}</div>
                      <div className="sidebar-event-time">
                        {formatTime(ev.startTime, ev.endTime)}
                      </div>
                      {ev.description && (
                        <div className="sidebar-event-desc">
                          {ev.description}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
