import { NavLink, Link } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  User,
  Compass,
  Settings,
  Bell,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useProfiles } from "../../context/ProfilesContext";
import {
  LogoMark,
} from "../ui/Logo";

// Bottom tab bar (mobile) + side navigation (desktop).
const items = [
  { to: "/app/discover", icon: Compass, label: "nav.discover" },
  { to: "/app/likes", icon: Heart, label: "nav.likes" },
  { to: "/app/matches", icon: MessageCircle, label: "nav.matches" },
  { to: "/app/profile", icon: User, label: "nav.profile" },
];

export default function AppShell({ children }) {
  const { t } = useLanguage();
  const { conversations, likedMeCount } = useProfiles();
  const unread = conversations.filter((c) => c.unread).length;

  const cls = ({ isActive }) =>
    `relative flex items-center justify-center gap-1 px-3 py-1 md:h-12 md:w-12 md:p-0 rounded-full transition-colors ${
      isActive
        ? "text-persimmon-700 md:bg-plum-700 md:text-white dark:text-persimmon-500"
        : "text-ink-500 hover:text-plum-700 dark:hover:text-night-text"
    }`;

  const Badge = ({ n }) =>
    n > 0 ? (
      <span
        className="absolute top-0 inset-e-0 h-2.5 w-2.5 rounded-full bg-persimmon-500 ring-2 ring-white dark:ring-night-950"
        aria-hidden="true"
      />
    ) : null;

  return (
    <div className="min-h-screen bg-cream-50 dark:bg-night-950">
      {/* Desktop side nav */}
      <aside className="fixed inset-s-0 top-0 z-40 hidden h-full w-20 flex-col items-center gap-1 border-e border-line-200 bg-white pt-6 dark:border-night-700 dark:bg-night-900 md:flex">
        <Link to="/" aria-label="Tandem home" className="mb-6">
          <LogoMark />
        </Link>
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={cls} aria-label={t(label)}>
            <Icon size={22} strokeWidth={1.75} />
            <Badge
              n={
                (to.endsWith("likes") && likedMeCount) ||
                (to.endsWith("matches") && unread) ||
                0
              }
            />
          </NavLink>
        ))}
        <div className="mt-auto mb-6 flex flex-col items-center gap-1">
          <NavLink
            to="/app/notifications"
            className={cls}
            aria-label="Notifications"
          >
            <Bell size={22} strokeWidth={1.75} />
          </NavLink>
          <NavLink to="/app/settings" className={cls} aria-label="Settings">
            <Settings size={22} strokeWidth={1.75} />
          </NavLink>
        </div>
      </aside>

      <main className="mx-auto min-h-screen w-full max-w-120 px-0 pb-24 md:ms-20 md:pb-0">
        {children}
      </main>

      {/* Mobile bottom tabs */}
      <nav className="safe-bottom fixed bottom-0 inset-x-0 z-40 flex justify-around border-t border-line-200 bg-white py-2 dark:border-night-700 dark:bg-night-900 md:hidden">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-3 py-1 ${isActive ? "text-persimmon-700 dark:text-persimmon-500" : "text-ink-500"}`
            }
            aria-label={t(label)}
          >
            <Icon size={22} strokeWidth={1.75} />
            <span className="text-[10px] font-medium">{t(label)}</span>
            <Badge
              n={
                (to.endsWith("likes") && likedMeCount) ||
                (to.endsWith("matches") && unread) ||
                0
              }
            />
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
