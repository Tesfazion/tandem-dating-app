import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import profilesData from "../data/profiles.json";
import conversationsData from "../data/conversations.json";
import replies from "../data/replies.json";

// Global state: passes, likes, matches, conversations + simulated replies.
const ProfilesContext = createContext(null);

export function ProfilesProvider({ children }) {
  const [passedIds, setPassedIds] = useLocalStorage("tandem_passed", []);
  const [likedIds, setLikedIds] = useLocalStorage("tandem_liked", []);
  const [superLikedIds, setSuperLikedIds] = useLocalStorage("tandem_super", []);
  const [matchedIds, setMatchedIds] = useLocalStorage("tandem_matches", []);
  const [newMatches, setNewMatches] = useState([]); // ids awaiting the match overlay
  const [conversations, setConversations] = useLocalStorage(
    "tandem_conversations",
    conversationsData,
  );
  const [blockedIds, setBlockedIds] = useLocalStorage("tandem_blocked", []);
  const [isPlus, setIsPlus] = useLocalStorage("tandem_plus", false);

  const available = useMemo(
    () =>
      profilesData.filter(
        (p) =>
          !passedIds.includes(p.id) &&
          !likedIds.includes(p.id) &&
          !blockedIds.includes(p.id),
      ),
    [passedIds, likedIds, blockedIds],
  );
  const byId = (id) => profilesData.find((p) => p.id === id);

  const like = useCallback(
    (id) => {
      setLikedIds((l) => (l.includes(id) ? l : [...l, id]));
      // ~35% of profiles already liked the user -> instant match
      if (
        byId(id)?.likedMe &&
        !matchedIds.includes(id) &&
        Math.random() < 0.35
      ) {
        setMatchedIds((m) => [...m, id]);
        setNewMatches((n) => [...n, id]);
        return true; // matched
      }
      return false;
    },
    [matchedIds, setLikedIds, setMatchedIds, setNewMatches],
  );

  const pass = useCallback(
    (id) => setPassedIds((l) => (l.includes(id) ? l : [...l, id])),
    [setPassedIds],
  );
  const superLike = useCallback(
    (id) => {
      setSuperLikedIds((l) => (l.includes(id) ? l : [...l, id]));
      setMatchedIds((m) => (m.includes(id) ? m : [...m, id]));
      setNewMatches((n) => (n.includes(id) ? n : [...n, id]));
    },
    [setSuperLikedIds, setMatchedIds, setNewMatches],
  );

  const undoLastPass = useCallback(() => {
    setPassedIds((l) => l.slice(0, -1));
  }, [setPassedIds]);

  const clearNewMatch = useCallback(
    (id) => setNewMatches((n) => n.filter((x) => x !== id)),
    [],
  );

  // Simulated reply after user sends a message (1–3s delay).
  const simulateReply = useCallback(
    (convId) => {
      const delay = 1000 + Math.random() * 2000;
      setTimeout(() => {
        setConversations((convs) =>
          convs.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  unread: true,
                  lastActive: "just now",
                  typing: false,
                  messages: [
                    ...c.messages,
                    {
                      from: "them",
                      text: replies[Math.floor(Math.random() * replies.length)],
                      time: "now",
                    },
                  ],
                }
              : c,
          ),
        );
      }, delay);
      setTimeout(
        () =>
          setConversations((convs) =>
            convs.map((c) => (c.id === convId ? { ...c, typing: true } : c)),
          ),
        Math.max(300, delay - 800),
      );
    },
    [setConversations],
  );

  const sendMessage = useCallback(
    (convId, text) => {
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
      simulateReply(convId);
    },
    [setConversations, simulateReply],
  );

  const markRead = useCallback(
    (convId) => {
      setConversations((convs) =>
        convs.map((c) =>
          c.id === convId ? { ...c, unread: false, typing: false } : c,
        ),
      );
    },
    [setConversations],
  );

  const unmatch = useCallback(
    (convId) => {
      setConversations((convs) => convs.filter((c) => c.id !== convId));
    },
    [setConversations],
  );

  const likedMeCount = useMemo(
    () => profilesData.filter((p) => p.likedMe && !blockedIds.includes(p.id)).length,
    [blockedIds],
  );

  const value = {
    profiles: profilesData,
    available,
    byId,
    passedIds,
    likedIds,
    superLikedIds,
    matchedIds,
    conversations,
    blockedIds,
    isPlus,
    setIsPlus,
    newMatches,
    clearNewMatch,
    likedMeCount,
    like,
    pass,
    superLike,
    undoLastPass,
    sendMessage,
    markRead,
    unmatch,
    setBlockedIds,
  };
  return (
    <ProfilesContext.Provider value={value}>
      {children}
    </ProfilesContext.Provider>
  );
}

export const useProfiles = () => useContext(ProfilesContext);

