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

  const fmtD = (y: number, m: number, d: number) =>
    `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  const todayStr = fmtD(now.getFullYear(), now.getMonth(), now.getDate());

  let monthEvents: any[] = [];
  let upcomingEvents: any[] = [];

  if (isSanityConfigured) {
    try {
      [monthEvents, upcomingEvents] = await Promise.all([
        client.fetch(EVENTS_BY_MONTH, { startDate, endDate }, { cache: "no-store" }),
        client.fetch(UPCOMING_EVENTS, { today: todayStr }, { cache: "no-store" }),
      ]);
    } catch (e) {
      console.error("Sanity fetch failed:", e);
    }
  }

  if (!isSanityConfigured) {
    monthEvents = [
      { _id: "1", title: "Team Standup", date: todayStr, startTime: "10:00", endTime: "10:30", color: "sky", description: "Daily sync with engineering" },
      { _id: "2", title: "Lunch with Client", date: todayStr, startTime: "12:30", endTime: "14:00", color: "emerald", description: "Discuss Q3 partnership" },
      { _id: "3", title: "Design Review", date: todayStr, startTime: "15:00", endTime: "16:00", color: "violet", description: "Review new dashboard mockups" },
      { _id: "4", title: "Project Review", date: fmtD(year, month, Math.min(15, lastDay)), startTime: "15:00", endTime: "16:30", color: "violet", description: "Sprint retrospective" },
      { _id: "5", title: "Dentist Appointment", date: fmtD(year, month, Math.min(22, lastDay)), startTime: "09:00", endTime: "10:00", color: "rose" },
      { _id: "6", title: "Team Offsite", date: fmtD(year, month, Math.min(18, lastDay)), color: "amber", description: "Annual team building event" },
      { _id: "7", title: "Product Launch", date: fmtD(year, month, Math.min(25, lastDay)), startTime: "14:00", color: "emerald", description: "v2.0 public release" },
      { _id: "8", title: "Board Meeting", date: fmtD(year, month, Math.min(10, lastDay)), startTime: "11:00", endTime: "12:30", color: "slate", description: "Quarterly review" },
      { _id: "9", title: "Yoga Class", date: fmtD(year, month, Math.min(8, lastDay)), startTime: "07:00", endTime: "08:00", color: "emerald" },
      { _id: "10", title: "Coffee Chat", date: fmtD(year, month, Math.min(12, lastDay)), startTime: "16:00", color: "amber", description: "Networking with Sarah" },
    ];
    upcomingEvents = monthEvents.filter((e) => e.date >= todayStr).sort((a, b) => a.date.localeCompare(b.date));
  }

  const allEventDates = [...new Set(monthEvents.map((e) => e.date))];

  return (
    <div className="app-layout">
      <Suspense fallback={null}>
        <CalendarHeader year={year} month={month} />
      </Suspense>

      <main className="main-content">
        <section className="calendar-section">
          <CalendarView year={year} month={month} events={monthEvents} allEvents={[...monthEvents, ...upcomingEvents.filter(u => !monthEvents.find(m => m._id === u._id))]} />
        </section>

        <UpcomingSidebar
          events={upcomingEvents}
          currentYear={year}
          currentMonth={month}
          allEventDates={allEventDates}
        />
      </main>
    </div>
  );
}
