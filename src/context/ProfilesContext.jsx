import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useEffect,
} from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuth } from "./AuthContext";
import { supabase } from "../lib/supabase";
import profilesData from "../data/profiles.json";
import conversationsData from "../data/conversations.json";

// Browser-local prototype state: passes, likes, reciprocal matches, and conversations.
const ProfilesContext = createContext(null);

function ensureDemoConversation(setConversations, profileId) {
  setConversations((conversations) => conversations.some((conversation) => (conversation.profileId || conversation.id) === profileId)
    ? conversations
    : [{ id: `demo-${profileId}`, profileId, lastActive: "just now", unread: false, messages: [] }, ...conversations]);
}

export function ProfilesProvider({ children }) {
  const { user } = useAuth();
  const liveMode = Boolean(supabase && user?.authMode === "supabase");
  const [passedIds, setPassedIds] = useLocalStorage("tandem_passed", []);
  const [likedIds, setLikedIds] = useLocalStorage("tandem_liked", []);
  const [promptReactions, setPromptReactions] = useLocalStorage("tandem_prompt_reactions", {});
  const [superLikedIds, setSuperLikedIds] = useLocalStorage("tandem_super", []);
  const [superLikesUsed, setSuperLikesUsed] = useLocalStorage("tandem_super_used", 0);
  const [matchedIds, setMatchedIds] = useLocalStorage("tandem_matches", []);
  const [newMatches, setNewMatches] = useState([]); // ids awaiting the match overlay
  const [conversations, setConversations] = useLocalStorage(
    "tandem_conversations",
    conversationsData,
  );
  const [blockedIds, setBlockedIds] = useLocalStorage("tandem_blocked", []);
  const [isPlus, setIsPlus] = useLocalStorage("tandem_plus", false);
  const [liveProfiles, setLiveProfiles] = useState([]);
  const [liveConversations, setLiveConversations] = useState([]);
  const [liveLocationShares, setLiveLocationShares] = useState([]);
  const [liveLocationSharingAvailable, setLiveLocationSharingAvailable] = useState(false);
  const [liveMatchedIds, setLiveMatchedIds] = useState([]);
  const [liveIncomingLikes, setLiveIncomingLikes] = useState([]);
  const [livePassedIds, setLivePassedIds] = useState([]);
  const [liveLikedIds, setLiveLikedIds] = useState([]);
  const [liveBlockedIds, setLiveBlockedIds] = useState([]);
  const [liveNotifications, setLiveNotifications] = useState([]);
  const [liveNotificationsOwnerId, setLiveNotificationsOwnerId] = useState(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState(false);
  const [liveLoadAttempt, setLiveLoadAttempt] = useState(0);

  useEffect(() => {
    if (!liveMode || !user?.id) return;
    let active = true;
    let activeChannel;
    setLiveNotificationsOwnerId(null);
    setLiveLoading(true);
    setLiveError(false);
    // Clear the previous account's private data before loading this session.
    setLiveProfiles([]);
    setLiveConversations([]);
    setLiveLocationShares([]);
    setLiveLocationSharingAvailable(false);
    setLiveMatchedIds([]);
    setLiveIncomingLikes([]);
    setLivePassedIds([]);
    setLiveLikedIds([]);
    setLiveBlockedIds([]);
    setLiveNotifications([]);
    const load = async () => {
      const [{ data: profileRows, error: profileError }, { data: matches, error: matchError }, { data: likes, error: likesError }, { data: passes, error: passesError }, { data: sent, error: sentError }, { data: blocks, error: blocksError }, { data: notificationRows, error: notificationsError }] = await Promise.all([
        supabase.from("discoverable_profiles").select("*").neq("member_id", user.id),
        supabase.from("matches").select("id,member_low,member_high,created_at").or(`member_low.eq.${user.id},member_high.eq.${user.id}`),
        supabase.from("likes").select("from_member").eq("to_member", user.id),
        supabase.from("member_passes").select("passed_member_id").eq("member_id", user.id),
        supabase.from("likes").select("to_member").eq("from_member", user.id),
        supabase.from("blocks").select("blocked_id").eq("blocker_id", user.id),
        supabase.from("member_notifications").select("id,kind,actor_id,conversation_id,match_id,created_at,read_at").order("created_at", { ascending: false }).limit(100),
      ]);
      if (profileError || matchError || likesError || passesError || sentError || blocksError || notificationsError) throw profileError || matchError || likesError || passesError || sentError || blocksError || notificationsError;
      const otherIds = (matches || []).map((match) => match.member_low === user.id ? match.member_high : match.member_low);
      const participantIds = [...new Set([...otherIds, ...(likes || []).map((like) => like.from_member)])];
      const { data: matchedProfiles, error: matchedError } = participantIds.length
        ? await supabase.from("discoverable_profiles").select("*").in("member_id", participantIds)
        : { data: [], error: null };
      if (matchedError) throw matchedError;
      const rowToProfile = async (row) => {
        const photos = await Promise.all((row.photo_keys || []).map(async (key) => {
          const { data } = await supabase.storage.from("profile-photos").createSignedUrl(key, 3600);
          return data?.signedUrl || null;
        }));
        return {
          id: row.member_id,
          name: row.display_name,
          age: row.age,
          city: row.city,
          distanceKm: 0,
          gender: row.gender,
          bio: row.bio,
          interests: row.interests || [],
          prompts: Array.isArray(row.prompts) ? row.prompts : [],
          photos: photos.filter(Boolean),
          verified: false,
          likedMe: false,
        };
      };
      const conversationRows = matches?.length
        ? await supabase.from("conversations").select("id,match_id,last_message_at").in("match_id", matches.map((m) => m.id))
        : { data: [], error: null };
      if (conversationRows.error) throw conversationRows.error;
      const convIds = (conversationRows.data || []).map((c) => c.id);
      const messageRows = convIds.length
        ? await supabase.from("messages").select("id,conversation_id,sender_id,body,created_at,read_at").in("conversation_id", convIds).order("created_at")
        : { data: [], error: null };
      if (messageRows.error) throw messageRows.error;
      const locationTableProbe = await supabase.from("conversation_location_shares").select("id").limit(1);
      const migrationMissing = ["42P01", "PGRST205"].includes(locationTableProbe.error?.code);
      if (locationTableProbe.error && !migrationMissing) throw locationTableProbe.error;
      if (migrationMissing) console.warn("Location sharing is unavailable until its Supabase migration is deployed.");
      const locationRows = convIds.length && !migrationMissing
        ? await supabase.from("conversation_location_shares").select("id,conversation_id,sender_id,latitude,longitude,created_at,expires_at").in("conversation_id", convIds).gt("expires_at", new Date().toISOString()).order("created_at")
        : { data: [], error: null };
      if (locationRows.error) throw locationRows.error;
      const mappedProfiles = await Promise.all((profileRows || []).map(rowToProfile));
      const mappedMatched = await Promise.all((matchedProfiles || []).map(rowToProfile));
      const profileMap = new Map([...mappedProfiles, ...mappedMatched].map((profile) => [profile.id, profile]));
      if (!active) return;
      setLiveProfiles(mappedProfiles);
      setLiveLocationShares((locationRows.data || []).map((row) => ({
        id: row.id,
        conversationId: row.conversation_id,
        senderId: row.sender_id,
        latitude: row.latitude,
        longitude: row.longitude,
        createdAt: row.created_at,
        expiresAt: row.expires_at,
      })));
      setLiveLocationSharingAvailable(!migrationMissing);
      setLiveNotifications((notificationRows || []).map((row) => ({
        ...row,
        actorName: profileMap.get(row.actor_id)?.name || "A member",
      })));
      setLiveNotificationsOwnerId(user.id);
      const passedSet = new Set((passes || []).map((pass) => pass.passed_member_id));
      setLiveIncomingLikes((likes || []).filter((like) => !passedSet.has(like.from_member)).map((like) => profileMap.get(like.from_member)).filter(Boolean));
      setLivePassedIds((passes || []).map((pass) => pass.passed_member_id));
      setLiveLikedIds((sent || []).map((like) => like.to_member));
      setLiveBlockedIds((blocks || []).map((block) => block.blocked_id));
      setLiveMatchedIds(otherIds);
      setLiveConversations((conversationRows.data || []).map((conversation) => {
        const match = matches.find((item) => item.id === conversation.match_id);
        const profileId = match.member_low === user.id ? match.member_high : match.member_low;
        const messages = (messageRows.data || []).filter((m) => m.conversation_id === conversation.id).map((m) => ({
          id: m.id,
          from: m.sender_id === user.id ? "me" : "them",
          text: m.body,
          readAt: m.read_at,
          time: new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }));
        return {
          id: conversation.id,
          profileId,
          lastActive: "recently",
          unread: messages.some((message) => message.from === "them" && !message.readAt),
          messages,
          profile: profileMap.get(profileId),
        };
      }));
      activeChannel = supabase.channel(`member-messages:${user.id}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "member_notifications", filter: `recipient_id=eq.${user.id}` }, ({ new: row }) => {
          setLiveNotifications((items) => items.some((item) => item.id === row.id) ? items : [{ ...row, actorName: profileMap.get(row.actor_id)?.name || "A member" }, ...items].slice(0, 100));
        })
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "member_notifications", filter: `recipient_id=eq.${user.id}` }, ({ new: row }) => {
          setLiveNotifications((items) => items.map((item) => item.id === row.id ? { ...item, read_at: row.read_at } : item));
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, ({ new: row }) => {
          setLiveConversations((items) => items.map((conversation) => conversation.id === row.conversation_id && !conversation.messages.some((message) => message.id === row.id)
            ? { ...conversation, unread: row.sender_id !== user.id, messages: [...conversation.messages, { id: row.id, from: row.sender_id === user.id ? "me" : "them", text: row.body, readAt: row.read_at, time: new Date(row.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }] }
            : conversation));
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "conversation_location_shares" }, ({ new: row }) => {
          if (new Date(row.expires_at) <= new Date()) return;
          setLiveLocationShares((items) => items.some((item) => item.id === row.id) ? items : [...items, {
            id: row.id,
            conversationId: row.conversation_id,
            senderId: row.sender_id,
            latitude: row.latitude,
            longitude: row.longitude,
            createdAt: row.created_at,
            expiresAt: row.expires_at,
          }]);
        })
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "conversation_location_shares" }, ({ old: row }) => {
          setLiveLocationShares((items) => items.filter((item) => item.id !== row.id));
        }).subscribe();
      setLiveLoading(false);
    };
    load().catch((error) => {
      console.error("Supabase profile load failed", error);
      if (active) {
        setLiveError(true);
        setLiveLoading(false);
      }
    });
    return () => { active = false; if (activeChannel) supabase.removeChannel(activeChannel); };
  }, [liveMode, user?.id, liveLoadAttempt]);

  const retryLiveLoad = useCallback(() => setLiveLoadAttempt((attempt) => attempt + 1), []);

  const profiles = liveMode ? liveProfiles : profilesData;
  const conversationsView = liveMode ? liveConversations : conversations;
  const matchedIdsView = liveMode ? liveMatchedIds : matchedIds;
  const available = useMemo(
    () =>
      profiles.filter(
        (p) =>
          !(liveMode ? livePassedIds : passedIds).includes(p.id) &&
          !(liveMode ? liveLikedIds : likedIds).includes(p.id) &&
          !(liveMode ? liveBlockedIds : blockedIds).includes(p.id),
      ),
    [profiles, passedIds, livePassedIds, liveMode, likedIds, liveLikedIds, blockedIds, liveBlockedIds],
  );
  const byId = useCallback((id) => profiles.find((p) => p.id === id), [profiles]);

  const like = useCallback(
    async (id) => {
      if (liveMode) {
        const { error } = await supabase.from("likes").insert({ from_member: user.id, to_member: id });
        if (error) throw error;
        setLiveLikedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
        const { data: match } = await supabase.from("matches").select("id").or(`and(member_low.eq.${user.id},member_high.eq.${id}),and(member_low.eq.${id},member_high.eq.${user.id})`).maybeSingle();
        if (match) {
          setLiveMatchedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
          const { data: conversation } = await supabase.from("conversations").select("id,match_id,last_message_at").eq("match_id", match.id).maybeSingle();
          const profile = liveProfiles.find((item) => item.id === id) || liveIncomingLikes.find((item) => item.id === id);
          if (conversation && profile) setLiveConversations((rows) => rows.some((row) => row.id === conversation.id) ? rows : [{ id: conversation.id, profileId: id, profile, messages: [], unread: false }, ...rows]);
          return true;
        }
        return false;
      }
      setLikedIds((l) => (l.includes(id) ? l : [...l, id]));
      // A sample match appears only when this fictional profile is marked as reciprocal.
      if (
        byId(id)?.likedMe &&
        !matchedIds.includes(id)
      ) {
        setMatchedIds((m) => [...m, id]);
        setNewMatches((n) => [...n, id]);
        ensureDemoConversation(setConversations, id);
        return true; // matched
      }
      return false;
    },
    [liveMode, user?.id, liveProfiles, liveIncomingLikes, byId, matchedIds, setLikedIds, setMatchedIds, setNewMatches, setConversations],
  );

  const pass = useCallback(
    async (id) => {
      if (liveMode) {
        const { error } = await supabase.from("member_passes").insert({ member_id: user.id, passed_member_id: id });
        if (error && error.code !== "23505") throw error;
        setLivePassedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
        setLiveIncomingLikes((items) => items.filter((item) => item.id !== id));
        return;
      }
      setPassedIds((l) => (l.includes(id) ? l : [...l, id]));
    },
    [liveMode, user?.id, setPassedIds],
  );
  const superLike = useCallback(
    (id) => {
      if (!isPlus && superLikesUsed >= 3) return { limited: true, matched: false };
      if (!isPlus) setSuperLikesUsed((used) => used + 1);
      setSuperLikedIds((l) => (l.includes(id) ? l : [...l, id]));
      setLikedIds((l) => (l.includes(id) ? l : [...l, id]));
      const mutual = Boolean(byId(id)?.likedMe);
      if (mutual && !matchedIds.includes(id)) {
        setMatchedIds((m) => [...m, id]);
        setNewMatches((n) => [...n, id]);
        ensureDemoConversation(setConversations, id);
      }
      return { limited: false, matched: mutual };
    },
    [isPlus, superLikesUsed, byId, matchedIds, setSuperLikesUsed, setSuperLikedIds, setLikedIds, setMatchedIds, setNewMatches, setConversations],
  );

  const acceptLike = useCallback(
    async (id) => {
      if (liveMode) {
        const { error } = await supabase.from("likes").insert({ from_member: user.id, to_member: id });
        if (error && error.code !== "23505") throw error;
        setLiveIncomingLikes((items) => items.filter((item) => item.id !== id));
        setLiveMatchedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
        const { data: match } = await supabase.from("matches").select("id").or(`and(member_low.eq.${user.id},member_high.eq.${id}),and(member_low.eq.${id},member_high.eq.${user.id})`).maybeSingle();
        if (match) {
          const { data: conversation } = await supabase.from("conversations").select("id,match_id,last_message_at").eq("match_id", match.id).maybeSingle();
          const profile = liveProfiles.find((item) => item.id === id) || liveIncomingLikes.find((item) => item.id === id);
          if (conversation && profile) setLiveConversations((rows) => rows.some((row) => row.id === conversation.id) ? rows : [{ id: conversation.id, profileId: id, profile, messages: [], unread: false }, ...rows]);
        }
        return;
      }
      setLikedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
      setMatchedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
      setNewMatches((ids) => ids.includes(id) ? ids : [...ids, id]);
      ensureDemoConversation(setConversations, id);
    },
    [liveMode, user?.id, liveProfiles, liveIncomingLikes, setLikedIds, setMatchedIds, setNewMatches, setConversations],
  );

  const savePromptReaction = useCallback(
    (profileId, promptIndex, comment) => setPromptReactions((reactions) => ({
      ...reactions,
      [profileId]: { ...(reactions[profileId] || {}), [promptIndex]: comment },
    })),
    [setPromptReactions],
  );

  const removePromptReaction = useCallback(
    (profileId, promptIndex) => setPromptReactions((reactions) => {
      const forProfile = { ...(reactions[profileId] || {}) };
      delete forProfile[promptIndex];
      return { ...reactions, [profileId]: forProfile };
    }),
    [setPromptReactions],
  );

  const undoLastPass = useCallback(() => {
    setPassedIds((l) => l.slice(0, -1));
  }, [setPassedIds]);

  const clearNewMatch = useCallback(
    (id) => setNewMatches((n) => n.filter((x) => x !== id)),
    [],
  );

  const sendMessage = useCallback(
    async (convId, text) => {
      if (liveMode) {
        const { data: message, error } = await supabase.from("messages").insert({ conversation_id: convId, sender_id: user.id, body: text }).select("id,conversation_id,sender_id,body,created_at").single();
        if (error) throw error;
        setLiveConversations((rows) => rows.map((c) => c.id === convId ? { ...c, messages: c.messages.some((row) => row.id === message.id) ? c.messages : [...c.messages, { id: message.id, from: "me", text, time: new Date(message.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }] } : c));
        return;
      }
      setConversations((convs) =>
        convs.map((c) =>
          c.id === convId
            ? {
                ...c,
                unread: false,
                lastActive: "just now",
                messages: [...c.messages, { from: "me", text, time: "now" }],
              }
            : c,
        ),
      );
    },
    [liveMode, user?.id, setConversations],
  );

  const shareLocation = useCallback(async (convId, coordinates) => {
    if (!liveMode) throw new Error("Location sharing requires a connected account");
    if (!liveLocationSharingAvailable) throw new Error("Location sharing is not available until the database migration is deployed");
    const { data, error } = await supabase.rpc("share_conversation_location", {
      p_conversation_id: convId,
      p_latitude: coordinates.latitude,
      p_longitude: coordinates.longitude,
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) throw new Error("Location share was not created");
    const share = {
      id: row.id,
      conversationId: row.conversation_id,
      senderId: row.sender_id,
      latitude: row.latitude,
      longitude: row.longitude,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
    };
    setLiveLocationShares((items) => items.some((item) => item.id === share.id) ? items : [...items, share]);
  }, [liveMode, liveLocationSharingAvailable]);

  const revokeLocationShare = useCallback(async (shareId) => {
    if (!liveMode) throw new Error("Location sharing requires a connected account");
    const { error } = await supabase.from("conversation_location_shares").delete().eq("id", shareId);
    if (error) throw error;
    setLiveLocationShares((items) => items.filter((item) => item.id !== shareId));
  }, [liveMode]);

  const reportMember = useCallback(async (subjectId, reason, details) => {
    if (!liveMode) return;
    const { error } = await supabase.from("reports").insert({ reporter_id: user.id, subject_id: subjectId, reason, details });
    if (error) throw error;
  }, [liveMode, user?.id]);

  const receiveDemoReply = useCallback(
    (convId, text) => {
      setConversations((convs) => convs.map((c) => c.id === convId ? {
        ...c,
        unread: false,
        lastActive: "just now",
        messages: [...c.messages, { from: "them", text, time: "now" }],
      } : c));
    },
    [setConversations],
  );

  const markRead = useCallback(
    async (convId) => {
      if (liveMode) {
        const { error } = await supabase.from("messages").update({ read_at: new Date().toISOString() }).eq("conversation_id", convId).neq("sender_id", user.id).is("read_at", null);
        if (error) throw error;
        setLiveConversations((rows) => rows.map((row) => row.id === convId ? { ...row, unread: false, messages: row.messages.map((message) => message.from === "them" && !message.readAt ? { ...message, readAt: new Date().toISOString() } : message) } : row));
        return;
      }
      setConversations((convs) =>
        convs.map((c) =>
          c.id === convId ? { ...c, unread: false, typing: false } : c,
        ),
      );
    },
    [liveMode, user?.id, setConversations],
  );

  const unmatch = useCallback(
    async (profileId) => {
      if (liveMode) {
        const [member_low, member_high] = user.id < profileId ? [user.id, profileId] : [profileId, user.id];
        const { error } = await supabase.from("unmatches").insert({ member_low, member_high, ended_by: user.id });
        if (error && error.code !== "23505") throw error;
        setLiveMatchedIds((ids) => ids.filter((id) => id !== profileId));
        setLiveConversations((rows) => rows.filter((row) => row.profileId !== profileId));
        return;
      }
      setConversations((convs) => convs.filter((c) => (c.profileId || c.id) !== profileId));
      setMatchedIds((ids) => ids.filter((id) => id !== profileId));
      setNewMatches((ids) => ids.filter((id) => id !== profileId));
    },
    [liveMode, user?.id, setConversations, setMatchedIds, setNewMatches],
  );

  const block = useCallback(
    async (profileId) => {
      if (liveMode) {
        const { error } = await supabase.from("blocks").insert({ blocker_id: user.id, blocked_id: profileId });
        if (error && error.code !== "23505") throw error;
        setLiveProfiles((rows) => rows.filter((row) => row.id !== profileId));
        setLiveBlockedIds((ids) => ids.includes(profileId) ? ids : [...ids, profileId]);
        setLiveMatchedIds((ids) => ids.filter((id) => id !== profileId));
        setLiveConversations((rows) => rows.filter((row) => row.profileId !== profileId));
        return;
      }
      setBlockedIds((ids) => ids.includes(profileId) ? ids : [...ids, profileId]);
      setConversations((convs) => convs.filter((c) => (c.profileId || c.id) !== profileId));
      setMatchedIds((ids) => ids.filter((id) => id !== profileId));
      setNewMatches((ids) => ids.filter((id) => id !== profileId));
    },
    [liveMode, user?.id, setBlockedIds, setConversations, setMatchedIds, setNewMatches],
  );

  const resetDemo = useCallback(() => {
    setPassedIds([]);
    setLikedIds([]);
    setPromptReactions({});
    setSuperLikedIds([]);
    setSuperLikesUsed(0);
    setMatchedIds([]);
    setConversations(conversationsData);
    setBlockedIds([]);
    setIsPlus(false);
    setNewMatches([]);
  }, [setPassedIds, setLikedIds, setPromptReactions, setSuperLikedIds, setSuperLikesUsed, setMatchedIds, setConversations, setBlockedIds, setIsPlus]);

  const likedMeCount = useMemo(
    () => liveMode ? liveIncomingLikes.length : profilesData.filter((p) => p.likedMe && !blockedIds.includes(p.id)).length,
    [liveMode, liveIncomingLikes, blockedIds],
  );

  const updateBlockedIds = useCallback(async (update) => {
    const current = liveMode ? liveBlockedIds : blockedIds;
    const next = typeof update === "function" ? update(current) : update;
    if (!liveMode) { setBlockedIds(next); return; }
    setLiveBlockedIds(next);
    try {
      for (const removedId of current.filter((id) => !next.includes(id))) {
        const { error } = await supabase.from("blocks").delete().eq("blocker_id", user.id).eq("blocked_id", removedId);
        if (error) throw error;
      }
    } catch (error) {
      setLiveBlockedIds(current);
      throw error;
    }
  }, [liveMode, liveBlockedIds, blockedIds, setBlockedIds, user?.id]);

  const markNotificationRead = useCallback(async (notificationId) => {
    if (!liveMode) return;
    const readAt = new Date().toISOString();
    const { error } = await supabase.from("member_notifications").update({ read_at: readAt }).eq("id", notificationId).is("read_at", null);
    if (error) throw error;
    setLiveNotifications((items) => items.map((item) => item.id === notificationId ? { ...item, read_at: item.read_at || readAt } : item));
  }, [liveMode]);

  const value = {
    profiles,
    available,
    byId,
    passedIds,
    likedIds,
    promptReactions,
    superLikedIds,
    superLikesUsed,
    matchedIds: matchedIdsView,
    conversations: conversationsView,
    blockedIds: liveMode ? liveBlockedIds : blockedIds,
    isPlus,
    setIsPlus,
    newMatches,
    clearNewMatch,
    likedMeCount,
    like,
    acceptLike,
    savePromptReaction,
    removePromptReaction,
    pass,
    superLike,
    undoLastPass,
    sendMessage,
    locationShares: liveMode ? liveLocationShares : [],
    locationSharingAvailable: liveMode && liveLocationSharingAvailable,
    shareLocation,
    revokeLocationShare,
    reportMember,
    receiveDemoReply,
    markRead,
    unmatch,
    block,
    resetDemo,
    liveMode,
    notifications: liveMode && liveNotificationsOwnerId === user?.id ? liveNotifications : [],
    markNotificationRead,
    liveLoading,
    liveError,
    retryLiveLoad,
    incomingLikes: liveMode ? liveIncomingLikes : profilesData.filter((p) => p.likedMe && !blockedIds.includes(p.id)),
    setBlockedIds: updateBlockedIds,
  };
  return (
    <ProfilesContext.Provider value={value}>
      {children}
    </ProfilesContext.Provider>
  );
}

export const useProfiles = () => useContext(ProfilesContext);

