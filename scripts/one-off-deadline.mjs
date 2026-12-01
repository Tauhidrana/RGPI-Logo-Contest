// Temporary one-off maintenance step: extend the live contest deadline.
// Runs inside Vercel's build so it can use the production Supabase credentials.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.log("[deadline] skipped: no Supabase credentials in this environment");
  process.exit(0);
}

const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
const endpoint = `${url.replace(/\/$/, "")}/rest/v1/settings?key=eq.contest_settings`;

const get = await fetch(`${endpoint}&select=value`, { headers });
if (!get.ok) throw new Error(`settings fetch failed: ${get.status} ${await get.text()}`);
const rows = await get.json();
const value = rows[0]?.value;
if (!value) throw new Error("contest_settings row not found");

value.deadline = "2026-12-07T23:59:00+06:00";
value.rules_bn[5] = "৭ ডিসেম্বর ২০২৬-এর পর কোনো লোগো গ্রহণ করা হবে না।";
value.rules_en[5] = "No entries accepted after 7 December 2026.";

const patch = await fetch(endpoint, {
  method: "PATCH",
  headers: { ...headers, Prefer: "return=representation" },
  body: JSON.stringify({ value, updated_at: new Date().toISOString() }),
});
if (!patch.ok) throw new Error(`settings patch failed: ${patch.status} ${await patch.text()}`);
const [row] = await patch.json();
console.log(`[deadline] live deadline is now ${row.value.deadline}; deadline rules updated`);
