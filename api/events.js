// Lists upcoming published meetups for the landing page.
import { fail, noStore, publishedEvents } from "../lib/meetups.js";

export async function GET() {
  try {
    return Response.json({ events: await publishedEvents() }, { headers: noStore });
  } catch {
    console.error("Meetup API request failed (GET).");
    return fail(503, "Meetup service is temporarily unavailable.");
  }
}
