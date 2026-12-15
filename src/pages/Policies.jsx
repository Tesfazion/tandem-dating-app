import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import DemoNotice from "../components/ui/DemoNotice";
import Logo from "../components/ui/Logo";

const policies = {
  privacy: {
    title: "Privacy overview",
    intro: "Tandem uses a connected account service to provide member profiles, matching, and conversations. Formal privacy terms must be reviewed for the regions where Tandem operates.",
    sections: [
      ["Account and profile information", "Your account, profile details, photos, likes, matches, messages, reports, and preferences are stored by the connected Tandem service."],
      ["Location", "Nearby discovery is opt-in. If enabled, precise coordinates are stored separately and expire within 24 hours; other members receive only an approximate distance. A location shared in a matched chat is a separate, time-limited action."],
      ["Your controls", "Settings provides account data export, profile visibility, blocked-member management, and account deletion when the relevant service functions are enabled."],
      ["Service details", "The service operator, hosting providers, retention schedule, and regional privacy contacts must be documented before public launch."],
    ],
  },
  terms: {
    title: "Terms and use",
    intro: "These service expectations do not replace legally reviewed terms for the regions where Tandem operates.",
    sections: [
      ["Eligibility", "Tandem is intended for adults aged 21 and older. Age is provided by the member and is not independently verified."],
      ["Respectful use", "Do not harass, threaten, impersonate, scam, coerce, or share another person's private information without consent."],
      ["Location and safety", "Use location sharing only when you choose to. Approximate discovery distance is not a guarantee of anyone's identity or safety."],
      ["Paid plans", "Subscriptions and checkout are not available. No payment is collected."],
    ],
  },
  contact: {
    title: "Contact",
    intro: "A public support contact has not yet been configured for this service.",
    sections: [
      ["In-app reports", "Use the report control in a member profile or conversation to submit a report to Tandem's service."],
      ["Urgent danger", "Tandem does not provide emergency response. Contact your local emergency services if you or someone else is in immediate danger."],
      ["Support contact", "A support email, response expectations, and data request contact must be published before public launch."],
    ],
  },
  guidelines: {
    title: "Community guidelines",
    intro: "These guidelines apply to member profiles and conversations.",
    sections: [
      ["Respect and consent", "Treat people with respect. Honor boundaries and stop contact when someone declines."],
      ["Be authentic", "Use photos and profile information that represent you. Do not impersonate others or misrepresent your identity."],
      ["No abuse or exploitation", "Harassment, hate, threats, scams, coercion, solicitation, and unsolicited explicit content are not allowed."],
      ["Report and block", "Use these controls to submit a report or stop contact. Review and response depend on service operations."],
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
        <p className="mt-10 text-xs font-semibold uppercase tracking-widest text-saffron-700 dark:text-saffron-500">Tandem · Service information</p>
        <h1 className="mt-2 font-display text-4xl text-oxblood-700 dark:text-night-text">{policy.title}</h1>
        <p className="mt-3 max-w-2xl text-ink-500 dark:text-night-muted">{policy.intro}</p>
        <div className="mt-8 space-y-4">
          {policy.sections.map(([title, body]) => <section key={title} className="rounded-card border border-line-200 bg-white p-5 dark:border-night-700 dark:bg-night-900"><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-ink-500 dark:text-night-muted">{body}</p></section>)}
        </div>
      </div>
    </main>
  );
}
