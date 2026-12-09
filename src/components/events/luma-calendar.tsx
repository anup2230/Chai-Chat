import { site } from "@/lib/site";

/** Luma's own calendar. It lists whatever is on the calendar, with no API key. */
export function LumaCalendar() {
  return (
    <iframe
      src={`https://luma.com/embed/calendar/${site.lumaCalendarId}/events`}
      title="ChaiChat event calendar on Luma"
      loading="lazy"
      allowFullScreen
      className="h-[450px] w-full rounded-2xl border border-line bg-paper sm:h-[600px]"
    />
  );
}
