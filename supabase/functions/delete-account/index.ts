import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const PAGE_SIZE = 500;
const REMOVE_BATCH_SIZE = 100;
const MAX_MEDIA_OBJECTS = 10_000;
const MAX_FOLDER_DEPTH = 8;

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
  const storage = admin.storage.from("profile-photos");
  const objectKeys: string[] = [];

  async function listOwnedObjects(folder: string, depth = 0): Promise<void> {
    if (depth > MAX_FOLDER_DEPTH) throw new Error("Storage folder depth limit reached");
    for (let offset = 0; ; offset += PAGE_SIZE) {
      const { data, error } = await storage.list(folder, {
        limit: PAGE_SIZE,
        offset,
        sortBy: { column: "name", order: "asc" },
      });
      if (error) throw error;
      const entries = data || [];
      for (const entry of entries) {
        const path = `${folder}/${entry.name}`;
        if (entry.id !== null) {
          objectKeys.push(path);
          if (objectKeys.length > MAX_MEDIA_OBJECTS) throw new Error("Storage object limit reached");
        } else {
          await listOwnedObjects(path, depth + 1);
        }
      }
      if (entries.length < PAGE_SIZE) return;
    }
  }

  try {
    await listOwnedObjects(user.id);
  } catch {
    return json({ error: "Could not prepare account deletion" }, 500);
  }

  // Delete in bounded batches. If a later batch fails, a retry can safely
  // continue because already-removed objects no longer appear in the listing.
  for (let offset = 0; offset < objectKeys.length; offset += REMOVE_BATCH_SIZE) {
    const { error } = await storage.remove(objectKeys.slice(offset, offset + REMOVE_BATCH_SIZE));
    if (error) return json({ error: "Could not remove private profile media" }, 500);
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) return json({ error: "Could not delete account" }, 500);
  return json({ deleted: true }, 200);

  function json(body: unknown, status: number) {
    return new Response(JSON.stringify(body), {
      status,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
});
