import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw, ShieldCheck, X } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { supabase } from "../lib/supabase";

export default function Moderation() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [reports, setReports] = useState([]);
  const [reportNotes, setReportNotes] = useState({});
  const [loading, setLoading] = useState(Boolean(supabase));
  const [busyId, setBusyId] = useState(null);
  const [loadError, setLoadError] = useState(supabase ? "" : "Connect Supabase to use staff review tools.");

  const loadQueue = useCallback(async () => {
    if (!supabase) return;
    const [mediaResult, reportResult] = await Promise.all([
      supabase.rpc("get_pending_profile_media"),
      supabase.rpc("get_moderation_reports"),
    ]);
    if (mediaResult.error || reportResult.error) {
      const error = mediaResult.error || reportResult.error;
      setLoadError(error.message.includes("Moderator access required") ? "Moderator access is required to view this queue." : "The review queue could not be loaded. Check your connection and try again.");
      setItems([]);
      setReports([]);
      setLoading(false);
      return;
    }
    const queue = await Promise.all((mediaResult.data || []).map(async (item) => {
      const { data: signed, error: imageError } = await supabase.storage.from("profile-photos").createSignedUrl(item.object_key, 300);
      return { ...item, imageUrl: imageError ? null : signed?.signedUrl || null };
    }));
    setItems(queue);
    setReports(reportResult.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { loadQueue(); }, [loadQueue]);

  const review = async (item, decision) => {
    setBusyId(item.media_id);
    const { error } = await supabase.rpc("review_profile_media", { p_media_id: item.media_id, p_decision: decision });
    if (error) {
      showToast(error.message || "Could not save this review", "error");
      setBusyId(null);
      return;
    }
    showToast(decision === "approved" ? "Photo approved" : "Photo rejected");
    setItems((current) => current.filter((entry) => entry.media_id !== item.media_id));
    setBusyId(null);
  };

  const reviewReport = async (report, decision) => {
    const note = reportNotes[report.report_id]?.trim() || "";
    if (decision === "dismissed" && !note) {
      showToast("Add a brief reason before dismissing a report", "error");
      return;
    }
    setBusyId(report.report_id);
    const { error } = await supabase.rpc("review_member_report", {
      p_report_id: report.report_id,
      p_decision: decision,
      p_note: note || null,
    });
    if (error) {
      showToast(error.message || "Could not save this report review", "error");
      setBusyId(null);
      return;
    }
    showToast(decision === "triaged" ? "Report marked for follow-up" : "Report dismissed");
    setReports((current) => current.filter((entry) => entry.report_id !== report.report_id));
    setBusyId(null);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-5 py-8 md:px-8">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-saffron-700 dark:text-saffron-500"><ShieldCheck size={15} /> Staff tools</p>
            <h1 className="mt-2 font-display text-3xl text-oxblood-700 dark:text-night-text">Safety review</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-ink-500 dark:text-night-muted">Review submitted photos and member reports. Access and decisions are restricted to trusted staff roles.</p>
          </div>
          <Button variant="neutral" size="sm" disabled={loading} onClick={() => { setLoading(true); setLoadError(""); loadQueue(); }} aria-label="Refresh review queue"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /></Button>
        </header>

        {loadError ? (
          <div role="alert" className="mt-8 rounded-card border border-line-200 bg-white p-6 text-sm leading-6 text-ink-700 dark:border-night-700 dark:bg-night-900 dark:text-night-text">
            <p>{loadError}</p>
            {user?.authMode !== "supabase" && <p className="mt-2 text-xs text-ink-500 dark:text-night-muted">Sign in with an account assigned a trusted moderator role.</p>}
          </div>
        ) : loading ? (
          <p className="mt-8 text-sm text-ink-500 dark:text-night-muted" role="status">Loading review queue…</p>
        ) : (
          <>
          <section className="mt-8">
          <h2 className="mb-4 font-display text-xl text-oxblood-700 dark:text-night-text">Pending photos</h2>
          {items.length === 0 ? <EmptyState title="No pending photos" body="All submitted profile photos have been reviewed." /> : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {items.map((item) => (
              <li key={item.media_id} className="overflow-hidden rounded-card border border-line-200 bg-white dark:border-night-700 dark:bg-night-900">
                {item.imageUrl ? <img src={item.imageUrl} alt="Member-submitted profile photo awaiting review" className="aspect-[4/5] w-full object-cover" /> : <div className="grid aspect-[4/5] place-items-center bg-cream-100 text-sm text-ink-500 dark:bg-night-800 dark:text-night-muted">Preview unavailable</div>}
                <div className="p-4">
                  <p className="text-xs text-ink-500 dark:text-night-muted">Submitted {new Date(item.uploaded_at).toLocaleDateString()}</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" className="flex-1" disabled={Boolean(busyId) || !item.imageUrl} onClick={() => review(item, "approved")}><Check size={15} /> Approve</Button>
                    <Button size="sm" variant="neutral" className="flex-1" disabled={Boolean(busyId) || !item.imageUrl} onClick={() => review(item, "rejected")}><X size={15} /> Reject</Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          )}
          </section>

          <section className="mt-10">
            <h2 className="mb-4 font-display text-xl text-oxblood-700 dark:text-night-text">Member reports</h2>
            {reports.length === 0 ? <EmptyState title="No open reports" body="There are no open or triaged reports in the queue." /> : (
              <ul className="space-y-4">
                {reports.map((report) => (
                  <li key={report.report_id} className="rounded-card border border-line-200 bg-white p-5 dark:border-night-700 dark:bg-night-900">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-ink-900 dark:text-night-text">{report.reason}</h3>
                      <span className="rounded-full bg-cream-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink-500 dark:bg-night-800 dark:text-night-muted">{report.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-ink-500 dark:text-night-muted">Received {new Date(report.created_at).toLocaleString()}</p>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink-700 dark:text-night-text">{report.details || "No additional details provided."}</p>
                    <label className="mt-4 block text-xs font-medium text-ink-500 dark:text-night-muted">Internal review note<textarea value={reportNotes[report.report_id] || ""} maxLength={1000} onChange={(event) => setReportNotes((current) => ({ ...current, [report.report_id]: event.target.value }))} rows={2} className="mt-1 w-full rounded-xl border border-line-200 bg-white p-3 text-sm text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-500 dark:border-night-700 dark:bg-night-800 dark:text-night-text" placeholder="Keep notes factual and limited to this review." /></label>
                    <div className="mt-3 flex justify-end gap-2">
                      <Button size="sm" variant="neutral" disabled={Boolean(busyId)} onClick={() => reviewReport(report, "dismissed")}>Dismiss</Button>
                      <Button size="sm" disabled={Boolean(busyId)} onClick={() => reviewReport(report, "triaged")}>Mark triaged</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
