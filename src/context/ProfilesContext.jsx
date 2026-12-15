import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useEffect,
} from "react";
import { useAuth } from "./AuthContext";
import { supabase } from "../lib/supabase";

const ProfilesContext = createContext(null);
const EMPTY_LIST = [];

export function ProfilesProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const liveMode = Boolean(supabase && user?.authMode === "supabase");
  const [liveProfiles, setLiveProfiles] = useState([]);
  const [liveConversations, setLiveConversations] = useState([]);
  const [liveLocationShares, setLiveLocationShares] = useState([]);
  const [liveLocationSharingAvailable, setLiveLocationSharingAvailable] = useState(false);
  const [nearbyMode, setNearbyMode] = useState(false);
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
    if (!liveMode || !userId) {
      setLiveProfiles([]);
      setLiveConversations([]);
      setLiveLocationShares([]);
      setLiveLocationSharingAvailable(false);
      setNearbyMode(false);
      setLiveMatchedIds([]);
      setLiveIncomingLikes([]);
      setLivePassedIds([]);
      setLiveLikedIds([]);
      setLiveBlockedIds([]);
      setLiveNotifications([]);
      setLiveNotificationsOwnerId(null);
      setLiveLoading(false);
      setLiveError(false);
      return;
    }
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
      const { data: locationActive, error: locationStatusError } = await supabase.rpc("has_active_discovery_location");
      if (locationStatusError && locationStatusError.code !== "PGRST202") throw locationStatusError;
      if (locationStatusError) console.warn("Nearby discovery is unavailable until its Supabase migration is deployed.");
      const hasActiveLocation = !locationStatusError && Boolean(locationActive);
      if (hasActiveLocation !== nearbyMode) {
        setNearbyMode(hasActiveLocation);
        return;
      }
      const profileQuery = hasActiveLocation
        ? supabase.rpc("discover_nearby_profiles", { p_radius_km: 100 })
        : supabase.from("discoverable_profiles").select("*").neq("member_id", userId);
      const [{ data: profileRows, error: profileError }, { data: matches, error: matchError }, { data: likes, error: likesError }, { data: passes, error: passesError }, { data: sent, error: sentError }, { data: blocks, error: blocksError }, { data: notificationRows, error: notificationsError }] = await Promise.all([
        profileQuery,
        supabase.from("matches").select("id,member_low,member_high,created_at").or(`member_low.eq.${userId},member_high.eq.${userId}`),
        supabase.from("likes").select("from_member").eq("to_member", userId),
        supabase.from("member_passes").select("passed_member_id").eq("member_id", userId),
        supabase.from("likes").select("to_member").eq("from_member", userId),
        supabase.from("blocks").select("blocked_id").eq("blocker_id", userId),
        supabase.from("member_notifications").select("id,kind,actor_id,conversation_id,match_id,created_at,read_at").order("created_at", { ascending: false }).limit(100),
      ]);
      if (profileError || matchError || likesError || passesError || sentError || blocksError || notificationsError) throw profileError || matchError || likesError || passesError || sentError || blocksError || notificationsError;
      const blockedSet = new Set((blocks || []).map((block) => block.blocked_id));
      const activeMatches = (matches || []).filter((match) => {
        const otherId = match.member_low === userId ? match.member_high : match.member_low;
        return !blockedSet.has(otherId);
      });
      const otherIds = activeMatches.map((match) => match.member_low === userId ? match.member_high : match.member_low);
      const participantIds = [...new Set([...otherIds, ...(likes || []).map((like) => like.from_member).filter((id) => !blockedSet.has(id))])];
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
          distanceKm: row.distance_km ?? null,
          gender: row.gender,
          bio: row.bio,
          interests: row.interests || [],
          prompts: Array.isArray(row.prompts) ? row.prompts : [],
          photos: photos.filter(Boolean),
          verified: false,
          likedMe: false,
        };
      };
      const conversationRows = activeMatches.length
        ? await supabase.from("conversations").select("id,match_id,last_message_at").in("match_id", activeMatches.map((m) => m.id))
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
      setLiveNotificationsOwnerId(userId);
      const passedSet = new Set((passes || []).map((pass) => pass.passed_member_id));
      setLiveIncomingLikes((likes || []).filter((like) => !passedSet.has(like.from_member) && !blockedSet.has(like.from_member)).map((like) => profileMap.get(like.from_member)).filter(Boolean));
      setLivePassedIds((passes || []).map((pass) => pass.passed_member_id));
      setLiveLikedIds((sent || []).map((like) => like.to_member));
      setLiveBlockedIds((blocks || []).map((block) => block.blocked_id));
      setLiveMatchedIds(otherIds);
      setLiveConversations((conversationRows.data || []).map((conversation) => {
        const match = activeMatches.find((item) => item.id === conversation.match_id);
        const profileId = match.member_low === userId ? match.member_high : match.member_low;
        const messages = (messageRows.data || []).filter((m) => m.conversation_id === conversation.id).map((m) => ({
          id: m.id,
          from: m.sender_id === userId ? "me" : "them",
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
      activeChannel = supabase.channel(`member-messages:${userId}`)
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "member_notifications", filter: `recipient_id=eq.${userId}` }, ({ new: row }) => {
          setLiveNotifications((items) => items.some((item) => item.id === row.id) ? items : [{ ...row, actorName: profileMap.get(row.actor_id)?.name || "A member" }, ...items].slice(0, 100));
        })
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "member_notifications", filter: `recipient_id=eq.${userId}` }, ({ new: row }) => {
          setLiveNotifications((items) => items.map((item) => item.id === row.id ? { ...item, read_at: row.read_at } : item));
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, ({ new: row }) => {
          setLiveConversations((items) => items.map((conversation) => conversation.id === row.conversation_id && !conversation.messages.some((message) => message.id === row.id)
            ? { ...conversation, unread: row.sender_id !== userId, messages: [...conversation.messages, { id: row.id, from: row.sender_id === userId ? "me" : "them", text: row.body, readAt: row.read_at, time: new Date(row.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }] }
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
  }, [liveMode, userId, liveLoadAttempt, nearbyMode]);

  const retryLiveLoad = useCallback(() => setLiveLoadAttempt((attempt) => attempt + 1), []);
  const enableNearbyDiscovery = useCallback(async () => {
    if (!liveMode) throw new Error("Nearby discovery requires a connected account.");
    const { error: discoveryError } = await supabase.rpc("discover_nearby_profiles", { p_radius_km: 100 });
    if (discoveryError?.code === "PGRST202") {
      throw new Error("Nearby discovery is not available until the database migration is deployed.");
    }
    if (discoveryError) throw discoveryError;
    if (!navigator.geolocation) throw new Error("Location services are not available in this browser.");
    const position = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: false,
        maximumAge: 60000,
        timeout: 15000,
      });
    });
    const { error } = await supabase.rpc("set_my_discovery_location", {
      p_latitude: position.coords.latitude,
      p_longitude: position.coords.longitude,
    });
    if (error) throw error;
    setNearbyMode(true);
  }, [liveMode]);
  const disableNearbyDiscovery = useCallback(async () => {
    if (!liveMode) throw new Error("Nearby discovery requires a connected account.");
    const { error } = await supabase.rpc("clear_my_discovery_location");
    if (error) throw error;
    setNearbyMode(false);
  }, [liveMode]);

  const profiles = liveMode ? liveProfiles : EMPTY_LIST;
  const conversationsView = liveMode ? liveConversations : EMPTY_LIST;
  const matchedIdsView = liveMode ? liveMatchedIds : EMPTY_LIST;
  const available = useMemo(
    () => profiles.filter((profile) =>
      !livePassedIds.includes(profile.id)
      && !liveLikedIds.includes(profile.id)
      && !liveBlockedIds.includes(profile.id)),
    [profiles, livePassedIds, liveLikedIds, liveBlockedIds],
  );
  const byId = useCallback((id) => profiles.find((p) => p.id === id), [profiles]);

  const like = useCallback(
    async (id) => {
      if (!liveMode) throw new Error("Discovery requires a connected account.");
      const { error } = await supabase.from("likes").insert({ from_member: userId, to_member: id });
      if (error) throw error;
      setLiveLikedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
      const { data: match, error: matchError } = await supabase.from("matches").select("id").or(`and(member_low.eq.${userId},member_high.eq.${id}),and(member_low.eq.${id},member_high.eq.${userId})`).maybeSingle();
      if (matchError) throw matchError;
      if (!match) return false;
      setLiveMatchedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
      const { data: conversation, error: conversationError } = await supabase.from("conversations").select("id,match_id,last_message_at").eq("match_id", match.id).maybeSingle();
      if (conversationError) throw conversationError;
      const profile = liveProfiles.find((item) => item.id === id) || liveIncomingLikes.find((item) => item.id === id);
      if (conversation && profile) setLiveConversations((rows) => rows.some((row) => row.id === conversation.id) ? rows : [{ id: conversation.id, profileId: id, profile, messages: [], unread: false }, ...rows]);
      return true;
    },
    [liveMode, userId, liveProfiles, liveIncomingLikes],
  );

  const pass = useCallback(
    async (id) => {
      if (!liveMode) throw new Error("Discovery requires a connected account.");
      const { error } = await supabase.from("member_passes").insert({ member_id: userId, passed_member_id: id });
      if (error && error.code !== "23505") throw error;
      setLivePassedIds((ids) => ids.includes(id) ? ids : [...ids, id]);
      setLiveIncomingLikes((items) => items.filter((item) => item.id !== id));
    },
    [liveMode, userId],
  );

  const acceptLike = useCallback(async (id) => {
    if (!liveMode) throw new Error("Likes require a connected account.");
    await like(id);
    setLiveIncomingLikes((items) => items.filter((item) => item.id !== id));
  }, [liveMode, like]);

  const sendMessage = useCallback(
    async (convId, text) => {
      if (!liveMode) throw new Error("Messaging requires a connected account.");
      const { data: message, error } = await supabase.from("messages").insert({ conversation_id: convId, sender_id: userId, body: text }).select("id,conversation_id,sender_id,body,created_at").single();
      if (error) throw error;
      setLiveConversations((rows) => rows.map((c) => c.id === convId ? { ...c, messages: c.messages.some((row) => row.id === message.id) ? c.messages : [...c.messages, { id: message.id, from: "me", text, time: new Date(message.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }] } : c));
    },
    [liveMode, userId],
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
    if (!liveMode) throw new Error("Reporting requires a connected account.");
    const { error } = await supabase.from("reports").insert({ reporter_id: userId, subject_id: subjectId, reason, details });
    if (error) throw error;
  }, [liveMode, userId]);

  const markRead = useCallback(
    async (convId) => {
      if (!liveMode) throw new Error("Messaging requires a connected account.");
      const readAt = new Date().toISOString();
      const { error } = await supabase.from("messages").update({ read_at: readAt }).eq("conversation_id", convId).neq("sender_id", userId).is("read_at", null);
      if (error) throw error;
      setLiveConversations((rows) => rows.map((row) => row.id === convId ? { ...row, unread: false, messages: row.messages.map((message) => message.from === "them" && !message.readAt ? { ...message, readAt } : message) } : row));
    },
    [liveMode, userId],
  );

  const unmatch = useCallback(
    async (profileId) => {
      if (!liveMode) throw new Error("Unmatching requires a connected account.");
      const [member_low, member_high] = userId < profileId ? [userId, profileId] : [profileId, userId];
      const { error } = await supabase.from("unmatches").insert({ member_low, member_high, ended_by: userId });
      if (error && error.code !== "23505") throw error;
      setLiveMatchedIds((ids) => ids.filter((id) => id !== profileId));
      setLiveConversations((rows) => rows.filter((row) => row.profileId !== profileId));
    },
    [liveMode, userId],
  );

  const block = useCallback(
    async (profileId) => {
      if (!liveMode) throw new Error("Blocking requires a connected account.");
      const { error } = await supabase.from("blocks").insert({ blocker_id: userId, blocked_id: profileId });
      if (error && error.code !== "23505") throw error;
      setLiveProfiles((rows) => rows.filter((row) => row.id !== profileId));
      setLiveBlockedIds((ids) => ids.includes(profileId) ? ids : [...ids, profileId]);
      setLiveMatchedIds((ids) => ids.filter((id) => id !== profileId));
      setLiveConversations((rows) => rows.filter((row) => row.profileId !== profileId));
    },
    [liveMode, userId],
  );

  const likedMeCount = useMemo(
    () => liveIncomingLikes.length,
    [liveIncomingLikes],
  );

  const updateBlockedIds = useCallback(async (update) => {
    if (!liveMode) throw new Error("Block management requires a connected account.");
    const current = liveBlockedIds;
    const next = typeof update === "function" ? update(current) : update;
    setLiveBlockedIds(next);
    try {
      for (const removedId of current.filter((id) => !next.includes(id))) {
        const { error } = await supabase.from("blocks").delete().eq("blocker_id", userId).eq("blocked_id", removedId);
        if (error) throw error;
      }
    } catch (error) {
      setLiveBlockedIds(current);
      throw error;
    }
  }, [liveMode, liveBlockedIds, userId]);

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
    passedIds: livePassedIds,
    likedIds: liveLikedIds,
    matchedIds: matchedIdsView,
    conversations: conversationsView,
    blockedIds: liveBlockedIds,
    likedMeCount,
    like,
    acceptLike,
    pass,
    sendMessage,
    locationShares: liveMode ? liveLocationShares : [],
    locationSharingAvailable: liveMode && liveLocationSharingAvailable,
    shareLocation,
    revokeLocationShare,
    reportMember,
    markRead,
    unmatch,
    block,
    nearbyMode,
    enableNearbyDiscovery,
    disableNearbyDiscovery,
    liveMode,
    notifications: liveMode && liveNotificationsOwnerId === userId ? liveNotifications : EMPTY_LIST,
    markNotificationRead,
    liveLoading,
    liveError,
    retryLiveLoad,
    incomingLikes: liveIncomingLikes,
    setBlockedIds: updateBlockedIds,
  };
  return (
    <ProfilesContext.Provider value={value}>
      {children}
    </ProfilesContext.Provider>
  );
}

export const useProfiles = () => useContext(ProfilesContext);

