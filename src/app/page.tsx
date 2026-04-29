import { Suspense } from "react";
import { client, isSanityConfigured } from "@/sanity/lib/client";
import { EVENTS_BY_MONTH, UPCOMING_EVENTS } from "@/sanity/lib/queries";
import CalendarHeader from "@/components/CalendarHeader";
import CalendarView from "@/components/CalendarView";
import UpcomingSidebar from "@/components/UpcomingSidebar";

interface PageProps {
  searchParams: Promise<{ year?: string; month?: string }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const now = new Date();
  const year = params.year ? parseInt(params.year) : now.getFullYear();
  const month = params.month ? parseInt(params.month) : now.getMonth();

  const formatDate = (y: number, m: number, d: number) => {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  };

  // Build date range for the month
  const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  // Fetch events for this month and upcoming events in parallel
  let monthEvents: any[] = [];
  let upcomingEvents: any[] = [];

  if (isSanityConfigured) {
    try {
      [monthEvents, upcomingEvents] = await Promise.all([
        client.fetch(EVENTS_BY_MONTH, { startDate, endDate }, { cache: 'no-store' }),
        client.fetch(UPCOMING_EVENTS, { today: todayStr }, { cache: 'no-store' }),
      ]);
    } catch (e) {
      console.error("Sanity fetch failed:", e);
    }
  }

  // Pre-load sample events if nothing was fetched or if Sanity isn't configured
  if (!isSanityConfigured) {
    monthEvents = [
      { _id: "1", title: "Team Standup", date: todayStr, startTime: "10:00", endTime: "10:30", color: "sky" },
      { _id: "2", title: "Lunch with Client", date: todayStr, startTime: "12:30", endTime: "14:00", color: "emerald" },
      { _id: "3", title: "Project Review", date: formatDate(year, month, 15), startTime: "15:00", color: "violet" },
      { _id: "4", title: "Dentist", date: formatDate(year, month, 22), color: "rose" },
    ];
    
    upcomingEvents = monthEvents.filter(e => e.date >= todayStr).sort((a, b) => a.date.localeCompare(b.date));
  }

  return (
    <div className="app-layout">
      <Suspense fallback={null}>
        <CalendarHeader year={year} month={month} />
      </Suspense>

      <main className="main-content">
        <section className="calendar-section">
          <CalendarView year={year} month={month} events={monthEvents} />
        </section>

        <UpcomingSidebar events={upcomingEvents} />
      </main>
    </div>
  );
}
