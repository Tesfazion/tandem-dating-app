import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  // Requests require a verified bearer token; browser cookies are not used.
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const privateResponseHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
};
const PAGE_SIZE = 500;

async function fetchAllRows<T>(fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const page = data || [];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

async function fetchInChunks<T>(ids: string[], fetchChunk: (chunk: string[]) => Promise<T[]>): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; offset < ids.length; offset += 100) {
    rows.push(...await fetchChunk(ids.slice(offset, offset + 100)));
  }
  return rows;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ error: "Authentication required" }, 401);
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Function is not configured" }, 503);

  const authClient = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: { user }, error: authError } = await authClient.auth.getUser();
  if (authError || !user) return json({ error: "Invalid session" }, 401);

  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const memberId = user.id;

  try {
    const [member, profile, preferences, consents, likesSent, likesReceived, matches, reportsSubmitted, media, blocks, notifications] = await Promise.all([
      admin.from("members").select("*").eq("id", memberId).maybeSingle(),
      admin.from("profiles").select("*").eq("member_id", memberId).maybeSingle(),
      admin.from("member_preferences").select("*").eq("member_id", memberId).maybeSingle(),
      fetchAllRows((from, to) => admin.from("member_consents").select("*").eq("member_id", memberId).order("granted_at").order("id").range(from, to)),
      fetchAllRows((from, to) => admin.from("likes").select("*").eq("from_member", memberId).order("created_at").order("id").range(from, to)),
      fetchAllRows((from, to) => admin.from("likes").select("*").eq("to_member", memberId).order("created_at").order("id").range(from, to)),
      fetchAllRows((from, to) => admin.from("matches").select("id,member_low,member_high,created_at").or(`member_low.eq.${memberId},member_high.eq.${memberId}`).order("created_at").order("id").range(from, to)),
      fetchAllRows((from, to) => admin.from("reports").select("id,subject_id,reason,details,status,created_at").eq("reporter_id", memberId).order("created_at").order("id").range(from, to)),
      fetchAllRows((from, to) => admin.from("profile_media").select("id,object_key,review_status,created_at,reviewed_at").eq("member_id", memberId).order("created_at").order("id").range(from, to)),
      fetchAllRows((from, to) => admin.from("blocks").select("blocked_id,created_at").eq("blocker_id", memberId).order("created_at").order("blocked_id").range(from, to)),
      fetchAllRows((from, to) => admin.from("member_notifications").select("id,actor_id,kind,match_id,conversation_id,created_at,read_at").eq("recipient_id", memberId).order("created_at").order("id").range(from, to)),
    ]);
    if (member.error || profile.error || preferences.error) throw new Error("Account export query failed");

    const matchIds = (matches || []).map((match) => match.id);
    const conversations = await fetchInChunks(matchIds, (chunk) => fetchAllRows((from, to) =>
      admin.from("conversations").select("id,match_id,created_at,last_message_at").in("match_id", chunk).order("created_at").order("id").range(from, to)));
    const conversationIds = conversations.map((conversation) => conversation.id);
    const messages = await fetchInChunks(conversationIds, (chunk) => fetchAllRows((from, to) =>
      admin.from("messages").select("id,conversation_id,sender_id,body,created_at,read_at").in("conversation_id", chunk).order("created_at").order("id").range(from, to)));
    const locationShares = await fetchInChunks(conversationIds, (chunk) => fetchAllRows((from, to) =>
      admin.from("conversation_location_shares").select("id,conversation_id,sender_id,latitude,longitude,created_at,expires_at").in("conversation_id", chunk).order("created_at").order("id").range(from, to)));

    return json({
      exportVersion: 3,
      exportedAt: new Date().toISOString(),
      account: { id: user.id, email: user.email, createdAt: user.created_at },
      member: member.data,
      profile: profile.data,
      preferences: preferences.data,
      consents,
      profileMedia: media,
      likesSent,
      likesReceived,
      matches,
      conversations,
      messages,
      locationShares,
      blocks,
      notifications,
      reportsSubmitted,
    }, 200, { "Content-Disposition": "attachment; filename=tandem-account-export.json", ...privateResponseHeaders });
  } catch {
    return json({ error: "Could not prepare account export" }, 500);
  }

  function json(body: unknown, status: number, extraHeaders: Record<string, string> = {}) {
    return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json", ...privateResponseHeaders, ...extraHeaders } });
  }
});
