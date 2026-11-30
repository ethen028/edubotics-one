import "server-only";
import { after } from "next/server";
import { currentCompanyId, inCompany } from "./company";
import { notify } from "./notifications";

/**
 * "Email all payslips" and "Email all certificates" build a PDF and send one email per person. That used to happen
 * inside the button press, so the page waited (and could time out) until the last email had gone. Now the press
 * answers at once and the sending carries on after the response (Next's `after`), in the same company. When it ends,
 * the person who pressed gets a note in their Inbox saying how many went and who was missed. Speed checklist item 7.
 */

export type BulkResult = { sent: number; total: number; failed: string[]; stopped?: string };

const running = Symbol.for("orbit.bulk-mail.running");
type Scope = typeof globalThis & { [running]?: Set<string> };
// One run per payroll month or workshop at a time, so pressing the button twice can't send everything twice.
const busy = ((globalThis as Scope)[running] ??= new Set<string>());

/** Whether a run with this key is still sending (in this server process). */
export function isSending(key: string) {
  return busy.has(key);
}

/** Starts `work` after the response. Returns false, and starts nothing, if the same run is still going. */
export async function sendInBackground(
  key: string,
  userId: string,
  note: { what: string; href: string },
  work: () => Promise<BulkResult>,
): Promise<boolean> {
  if (busy.has(key)) return false;
  busy.add(key);
  const companyId = await currentCompanyId();
  after(() =>
    inCompany(companyId, async () => {
      let result: BulkResult;
      try {
        result = await work();
      } catch {
        result = { sent: 0, total: 0, failed: [], stopped: "Something went wrong while sending. Try again, or send them one at a time." };
      } finally {
        busy.delete(key);
      }
      await notify([userId], null, { kind: "emails.sent", href: note.href, ...bulkNote(note.what, result) });
    }),
  );
  return true;
}

/** The Inbox note at the end of a run, in plain words. */
export function bulkNote(what: string, r: BulkResult): { title: string; body: string | null } {
  if (r.stopped) return { title: `${what}: sending stopped`, body: `Sent ${r.sent} of ${r.total}. ${r.stopped}` };
  if (r.failed.length) return { title: `${what}: ${r.sent} of ${r.total} sent`, body: `Not sent to ${r.failed.join(", ")}. See the reason next to each name.` };
  return { title: `${what} sent to ${r.sent} ${r.sent === 1 ? "person" : "people"}`, body: null };
}
