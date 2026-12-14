import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import DemoNotice from "../components/ui/DemoNotice";
import Logo from "../components/ui/Logo";

const policies = {
  privacy: {
    title: "Privacy overview",
    intro: "Tandem is currently a front-end demo. It does not provide a live dating service.",
    sections: [
      ["Demo data", "Demo account details, preferences, and sample interactions may be stored in this browser so the prototype can work. Do not enter real passwords, financial details, or sensitive personal information."],
      ["No live matching or delivery", "The prototype does not connect you with real members, send notifications, or deliver reports to a safety team."],
      ["Your controls", "You can clear this site's browser storage using your browser settings. Account deletion and data export are not connected in this demo."],
      ["Before launch", "A real service must publish its operator identity, lawful basis, retention periods, vendors, user rights, and contact route after regional legal review."],
    ],
  },
  terms: {
    title: "Terms preview",
    intro: "This page describes the prototype's intended boundaries. It is not a binding agreement for a launched service.",
    sections: [
      ["Prototype only", "Tandem currently provides simulated screens and fictional sample profiles. No real introductions, identity checks, payments, or support are provided."],
      ["Adults only concept", "The intended service is for adults aged 21 and older. This demo's age entry is not robust age assurance."],
      ["Respectful use", "Do not use the prototype to harass others, submit real credentials, or treat fictional profiles and badges as genuine."],
      ["Launch terms", "Operator details, governing law, dispute process, service rules, and enforceable terms must be reviewed and published before a real launch."],
    ],
  },
  contact: {
    title: "Contact",
    intro: "This prototype does not have a staffed support or safety inbox.",
    sections: [
      ["Product feedback", "Share feedback with the project team through the channel where you received this prototype."],
      ["Safety and reports", "In-app report actions are demonstrations only and are not reviewed. Do not use this prototype to report an urgent safety concern."],
      ["Before launch", "A public support email, response expectations, safety escalation route, and data request contact must be added here."],
    ],
  },
  guidelines: {
    title: "Community guidelines preview",
    intro: "These are proposed expectations for a future community, not evidence of active moderation.",
    sections: [
      ["Respect and consent", "Treat people with respect. Honor boundaries and stop contact when someone declines."],
      ["Be authentic", "Use truthful photos and profile information. Do not impersonate others or misrepresent identity."],
      ["No abuse or exploitation", "Harassment, hate, threats, scams, coercion, solicitation, and unsolicited explicit content would not be allowed."],
      ["Moderation status", "No live moderators review this demo. A staffed policy, report handling, appeals, and emergency process are required before launch."],
    ],
  },
};

export default function Policies() {
  const { page } = useParams();
  const policy = policies[page];
  if (!policy) {
    return <main className="grid min-h-screen place-items-center bg-cream-50 p-6 text-center dark:bg-night-950"><div><p className="font-display text-6xl text-oxblood-700 dark:text-night-text">Page not found</p><p className="mt-3 text-ink-500 dark:text-night-muted">That information page does not exist.</p><Link className="mt-5 inline-flex rounded-full bg-saffron-500 px-5 py-3 font-semibold text-ink-900 focus-visible:outline" to="/safety">Return to Safety Center</Link></div></main>;
  }
  return (
    <main className="min-h-screen bg-cream-50 text-ink-900 dark:bg-night-950 dark:text-night-text">
      <DemoNotice />
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-6 sm:px-8">
        <header className="flex items-center justify-between">
          <Link to="/" aria-label="Back to Tandem home" className="min-h-11 min-w-11 rounded-full p-2 hover:bg-oxblood-100 dark:hover:bg-night-800"><ChevronLeft className="rtl:rotate-180" size={20} /></Link>
          <Logo />
          <span className="w-10" />
        </header>
        <p className="mt-10 text-xs font-semibold uppercase tracking-widest text-saffron-700 dark:text-saffron-500">Tandem · Prototype information</p>
        <h1 className="mt-2 font-display text-4xl text-oxblood-700 dark:text-night-text">{policy.title}</h1>
        <p className="mt-3 max-w-2xl text-ink-500 dark:text-night-muted">{policy.intro}</p>
        <div className="mt-8 space-y-4">
          {policy.sections.map(([title, body]) => <section key={title} className="rounded-card border border-line-200 bg-white p-5 dark:border-night-700 dark:bg-night-900"><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-ink-500 dark:text-night-muted">{body}</p></section>)}
        </div>
      </div>
    </main>
  );
}
