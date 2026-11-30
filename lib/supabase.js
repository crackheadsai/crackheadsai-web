// Small helper for talking to Supabase's REST API from Vercel Functions.
// Reads SUPABASE_URL and the named key from the Vercel project's environment variables.
export function supabase(path, keyName = "SUPABASE_SECRET_KEY", options = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env[keyName];
  if (!url || !key) throw new Error("Set SUPABASE_URL and " + keyName + " in Vercel.");
  return fetch(new URL("/rest/v1/" + path, url), {
    ...options,
    headers: { apikey: key, ...options.headers },
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
}
