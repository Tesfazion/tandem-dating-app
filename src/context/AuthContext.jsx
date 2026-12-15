import { createContext, useContext, useEffect, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { supabase, supabaseConfigured } from "../lib/supabase";

const AuthContext = createContext(null);
const CONSENT_VERSION = "preview-2026-12";
const ALLOWED_CONSENTS = new Set(["age_declaration", "community_guidelines"]);

async function recordConsents(memberId, consentTypes) {
  const types = [...new Set((Array.isArray(consentTypes) ? consentTypes : []).filter((type) => ALLOWED_CONSENTS.has(type)))];
  if (!supabase || !memberId || !types.length) return;
  const { error } = await supabase.from("member_consents").upsert(
    types.map((consent_type) => ({ member_id: memberId, consent_type, document_version: CONSENT_VERSION })),
    { onConflict: "member_id,consent_type,document_version", ignoreDuplicates: true },
  );
  if (error) throw error;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [pendingConsent, setPendingConsent] = useLocalStorage("tandem_pending_consents", null);
  const [sessionReady, setSessionReady] = useState(!supabaseConfigured);
  useEffect(() => {
    const legacyDemoKeys = [
      "tandem_demo_account",
      "tandem_user",
      "tandem_passed",
      "tandem_liked",
      "tandem_prompt_reactions",
      "tandem_super",
      "tandem_super_used",
      "tandem_matches",
      "tandem_conversations",
      "tandem_blocked",
      "tandem_plus",
      "tandem_ob_demo_step",
      "tandem_ob_demo_data",
    ];
    legacyDemoKeys.forEach((key) => window.localStorage.removeItem(key));
  }, []);
  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const sessionUser = data.session?.user;
      setUser(sessionUser ? {
        id: sessionUser.id,
        email: sessionUser.email,
        name: sessionUser.user_metadata?.name || sessionUser.email?.split("@")[0],
        onboarded: Boolean(sessionUser.user_metadata?.onboarded),
        role: ["moderator", "admin"].includes(sessionUser.app_metadata?.role) ? sessionUser.app_metadata.role : null,
        authMode: "supabase",
      } : null);
      setSessionReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user;
      setUser(sessionUser ? {
        id: sessionUser.id,
        email: sessionUser.email,
        name: sessionUser.user_metadata?.name || sessionUser.email?.split("@")[0],
        onboarded: Boolean(sessionUser.user_metadata?.onboarded),
        role: ["moderator", "admin"].includes(sessionUser.app_metadata?.role) ? sessionUser.app_metadata.role : null,
        authMode: "supabase",
      } : null);
      setSessionReady(true);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [setUser]);
  useEffect(() => {
    if (!supabase || user?.authMode !== "supabase" || !user.id) return;
    let active = true;
    const restoreProfile = async () => {
      const [{ data: member }, { data: profile }, { data: preferences }] = await Promise.all([
        supabase.from("members").select("birth_date,intent,hidden_age,visibility_paused").eq("id", user.id).maybeSingle(),
        supabase.from("profiles").select("display_name,city,bio,gender,interests,prompts,photo_keys").eq("member_id", user.id).maybeSingle(),
        supabase.from("member_preferences").select("notification_matches,notification_messages,notification_tips,quiet_hours_start,quiet_hours_end,quiet_hours_timezone").eq("member_id", user.id).maybeSingle(),
      ]);
      if (!active) return;
      const photoUrls = await Promise.all((profile?.photo_keys || []).map(async (key) => {
        const { data } = await supabase.storage.from("profile-photos").createSignedUrl(key, 3600);
        return data?.signedUrl || null;
      }));
      const intentLabels = { long_term: "Long-term partner", long_term_open: "Long-term, open to short", short_term_open: "Short-term fun", friendship: "New friends", figuring_out: "Open to see" };
      setUser((current) => current?.id !== user.id ? current : ({
        ...current,
        birthday: member?.birth_date || current.birthday,
        lookingFor: intentLabels[member?.intent] || current.lookingFor,
        city: profile?.city || current.city,
        name: profile?.display_name || current.name,
        job: profile?.bio || current.job,
        gender: profile?.gender || current.gender,
        interests: profile?.interests || current.interests,
        prompts: profile?.prompts || current.prompts,
        photoKeys: profile?.photo_keys || [],
        photos: photoUrls.filter(Boolean),
        privacyPreferences: { ...current.privacyPreferences, hideProfile: Boolean(member?.visibility_paused), hideAge: Boolean(member?.hidden_age) },
        notificationPreferences: preferences ? {
          matches: preferences.notification_matches,
          messages: preferences.notification_messages,
          tips: preferences.notification_tips,
          quietHoursStart: preferences.quiet_hours_start?.slice(0, 5) || "",
          quietHoursEnd: preferences.quiet_hours_end?.slice(0, 5) || "",
          quietHoursTimezone: preferences.quiet_hours_timezone || "UTC",
        } : current.notificationPreferences,
        onboarded: Boolean(profile && member),
      }));
    };
    restoreProfile().catch((error) => console.error("Could not restore Supabase profile", error));
    return () => { active = false; };
  }, [user?.id, user?.authMode, setUser]);
  const signUp = async (email, password, consentTypes = []) => {
    if (!supabase) throw new Error("Account creation is unavailable because the connected service is not configured.");
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name: email.split("@")[0] } } });
    if (error) throw error;
    setPendingConsent({ email: email.trim().toLowerCase(), types: consentTypes });
    return { user: data.user, confirmationRequired: !data.session };
  };
  const login = async (email, password) => {
    if (!supabase) throw new Error("Sign-in is unavailable because the connected service is not configured.");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return { user: data.user, onboarded: Boolean(data.user.user_metadata?.onboarded) };
  };
  const logout = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
    setUser(null);
  };
  const requestPasswordReset = async (email) => {
    if (!supabase) throw new Error("Password recovery is unavailable because the connected service is not configured.");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset`,
    });
    if (error) throw error;
  };
  // Partial profile updates from Edit Profile / onboarding.
  const updateUser = async (patch) => {
    if (!supabase || user?.authMode !== "supabase") {
      throw new Error("Profile updates require a connected account.");
    }
    const nextUser = { ...user, ...(patch || {}) };
    {
      const { error: authError } = await supabase.auth.updateUser({ data: { name: nextUser.name, onboarded: nextUser.onboarded } });
      if (authError) throw authError;
      if (nextUser.privacyPreferences?.hideProfile !== undefined
        && Boolean(nextUser.privacyPreferences.hideProfile) !== Boolean(user?.privacyPreferences?.hideProfile)) {
        const { error } = await supabase.rpc("set_profile_visibility", { p_visible: !nextUser.privacyPreferences.hideProfile });
        if (error) throw error;
      }
      if (nextUser.birthday) {
        const intentMap = {
          "Long-term partner": "long_term",
          "Long-term, open to short": "long_term_open",
          "Short-term fun": "short_term_open",
          "Short-term, open to long": "short_term_open",
          "New friends": "friendship",
          "Open to see": "figuring_out",
          "Still figuring it out": "figuring_out",
        };
        const { error: memberError } = await supabase.from("members").upsert({
          id: user.id,
          birth_date: nextUser.birthday,
          intent: intentMap[nextUser.lookingFor] || "long_term",
        });
        if (memberError) throw memberError;
        if (pendingConsent) {
          const consentEmail = typeof pendingConsent.email === "string" ? pendingConsent.email.toLowerCase() : "";
          if (consentEmail && consentEmail === String(user.email || "").toLowerCase() && Array.isArray(pendingConsent.types)) {
            await recordConsents(user.id, pendingConsent.types);
          }
          setPendingConsent(null);
        }
        const { error: privacyError } = await supabase.from("members").update({ hidden_age: Boolean(nextUser.privacyPreferences?.hideAge) }).eq("id", user.id);
        if (privacyError) throw privacyError;
        const photoKeys = [...(nextUser.photoKeys || user.photoKeys || [])];
        for (const photo of nextUser.photos || []) {
          if (typeof photo !== "string" || !photo.startsWith("data:image/")) continue;
          const blob = await (await fetch(photo)).blob();
          if (!blob.type.match(/^image\/(jpeg|png|webp)$/) || blob.size > 5 * 1024 * 1024) throw new Error("Photos must be JPEG, PNG, or WebP under 5 MB.");
          const extension = blob.type === "image/jpeg" ? "jpg" : blob.type.slice(6);
          const objectKey = `${user.id}/${crypto.randomUUID()}.${extension}`;
          const { error: uploadError } = await supabase.storage.from("profile-photos").upload(objectKey, blob, { contentType: blob.type, upsert: false });
          if (uploadError) throw uploadError;
          const { error: mediaError } = await supabase.from("profile_media").insert({ member_id: user.id, object_key: objectKey });
          if (mediaError) {
            await supabase.storage.from("profile-photos").remove([objectKey]);
            throw mediaError;
          }
          photoKeys.push(objectKey);
        }
        const { error: profileError } = await supabase.from("profiles").upsert({
          member_id: user.id,
          display_name: nextUser.name || "",
          city: nextUser.city || "",
          bio: nextUser.job || "",
          gender: nextUser.gender || "prefer_not_to_say",
          interests: nextUser.interests || [],
          prompts: nextUser.prompts || [],
          photo_keys: photoKeys,
        });
        if (profileError) throw profileError;
        if (nextUser.onboarded) {
          const { error: completionError } = await supabase.rpc("complete_member_profile");
          if (completionError) throw completionError;
        }
      } else if (nextUser.privacyPreferences?.hideAge !== undefined) {
        const { error } = await supabase.from("members").update({ hidden_age: nextUser.privacyPreferences.hideAge }).eq("id", user.id);
        if (error) throw error;
      }
      if (nextUser.notificationPreferences) {
        const quietHoursStart = nextUser.notificationPreferences.quietHoursStart || null;
        const quietHoursEnd = nextUser.notificationPreferences.quietHoursEnd || null;
        if (Boolean(quietHoursStart) !== Boolean(quietHoursEnd)) {
          throw new Error("Choose both quiet-hours times or clear both fields.");
        }
        const { error } = await supabase.from("member_preferences").upsert({
          member_id: user.id,
          notification_matches: Boolean(nextUser.notificationPreferences.matches),
          notification_messages: Boolean(nextUser.notificationPreferences.messages),
          notification_tips: Boolean(nextUser.notificationPreferences.tips),
          quiet_hours_start: quietHoursStart,
          quiet_hours_end: quietHoursEnd,
          quiet_hours_timezone: quietHoursStart
            ? (nextUser.notificationPreferences.quietHoursTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC")
            : "UTC",
        });
        if (error) throw error;
      }
      setUser({ ...nextUser, ...(nextUser.birthday ? { photoKeys: nextUser.photoKeys || [] } : {}) });
    }
  };
  return (
    <AuthContext.Provider
      value={{ user, signUp, login, logout, updateUser, requestPasswordReset, isAuth: !!user, sessionReady, supabaseConfigured }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);

