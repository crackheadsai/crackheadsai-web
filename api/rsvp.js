// Saves an RSVP for a published, upcoming meetup.
import { fail, submitRsvp } from "../lib/meetups.js";

export async function POST(request) {
  try {
    return await submitRsvp(request);
  } catch {
    console.error("Meetup API request failed (POST).");
    return fail(503, "Meetup service is temporarily unavailable.");
  }
}
