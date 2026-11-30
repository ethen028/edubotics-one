"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { mailSetup, MAIL_NOT_READY, parseAddresses, sendEmail } from "@/lib/mail";
import { sendSchoolReminder } from "@/lib/payment-reminders";
import { logActivity } from "@/lib/activity";
import { certificatePdf, creditNotePdf, invoicePdf, letterPdf, payslipPdf, quotePdf, receiptPdf } from "@/lib/pdf";
import { canIssueKind } from "@/lib/letter-rules";
import { markQuoteSent } from "@/lib/quote-send";
import { calendarInvite } from "@/lib/ics";
import { canRecruit } from "@/lib/recruitment";
import { monthLabel } from "@/lib/payroll";
import { certificateEmail, payslipEmail } from "@/lib/email-templates";
import { canManageWorkshop, dateSpan } from "@/lib/workshops";
import { sendInBackground } from "@/lib/background-mail";
import type { FormState } from "@/components/action-form";

// Every email here goes out because someone pressed Send (the automatic reminder round is in src/lib/payment-reminders.ts). Each one is recorded in the email history.

const composer = z.object({
  subject: z.string().trim().min(1, "Enter a subject.").max(200),
  message: z.string().trim().min(1, "Write a message.").max(5000),
});

/** To, copy to, subject and message from the email form. */
function readComposer(formData: FormData) {
  const to = parseAddresses(formData.get("to") as string, { required: true });
  if ("error" in to) return { error: to.error };
  const cc = parseAddresses(formData.get("cc") as string, { required: false });
  if ("error" in cc) return { error: cc.error };
  const parsed = composer.safeParse({ subject: formData.get("subject"), message: formData.get("message") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  return { to: to.list, cc: cc.list, ...parsed.data };
}

async function readySettings() {
  const settings = await getSettings();
  const setup = mailSetup(settings);
  return setup === "READY" ? { settings } : { error: MAIL_NOT_READY[setup] };
}

const sentTo = (to: string[]) => `Sent to ${to.join(", ")}.`;

// ─── Invoices ──────────────────────────────────────────────────────────────

/** Email an issued invoice, or a payment reminder for it, with the invoice PDF attached. */
export async function emailInvoice(id: string, _: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["ADMIN", "MANAGER"]);
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const form = readComposer(formData);
  if ("error" in form) return { error: form.error };
  const kind = z.enum(["INVOICE", "PAYMENT_REMINDER"]).catch("INVOICE").parse(formData.get("kind"));
  const invoice = await db.invoice.findUnique({ where: { id } });
  if (!invoice || invoice.status !== "ISSUED") return { error: "Only an issued invoice can be emailed." };
  const pdf = (await invoicePdf(id))!;
  const result = await sendEmail({ kind, ...form, attachments: [pdf], links: { invoiceIds: [id] } }, ready.settings, user.id);
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices/dues");
  return "error" in result ? { error: result.error } : { ok: sentTo(form.to) };
}

/**
 * One reminder to a school for all its overdue invoices, from the Payments due page.
 * Goes to the invoice contact's email, else the school's.
 */
export async function remindSchool(organizationId: string): Promise<FormState> {
  const user = await requireUser(["ADMIN", "MANAGER"]);
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const result = await sendSchoolReminder(organizationId, ready.settings, { userId: user.id, name: user.name });
  revalidatePath("/invoices", "layout");
  return result;
}

/** Stop, or start again, automatic payment reminders to one school. Reminders by hand still work. */
export async function setSchoolAutoReminders(organizationId: string, paused: boolean): Promise<FormState> {
  const user = await requireUser(["ADMIN", "MANAGER"]);
  const org = await db.organization.update({
    where: { id: organizationId },
    data: { autoRemindersPausedAt: paused ? new Date() : null },
    select: { name: true },
  });
  await logActivity(user, "MONEY", "reminders.school", `${paused ? "Stopped" : "Restarted"} automatic payment reminders to ${org.name}`);
  revalidatePath("/invoices", "layout");
  return { ok: paused ? `${org.name} won't get automatic reminders.` : `Automatic reminders to ${org.name} are back on.` };
}

// ─── Credit notes ──────────────────────────────────────────────────────────

/** Email a credit note to the school with its PDF. */
export async function emailCreditNote(id: string, _: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["ADMIN", "MANAGER"]);
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const form = readComposer(formData);
  if ("error" in form) return { error: form.error };
  const note = await db.creditNote.findUnique({ where: { id } });
  if (!note || note.status !== "ISSUED") return { error: "Only an issued credit note can be emailed." };
  const pdf = (await creditNotePdf(id))!;
  const result = await sendEmail({ kind: "CREDIT_NOTE", ...form, attachments: [pdf], links: { creditNoteId: id } }, ready.settings, user.id);
  revalidatePath(`/credit-notes/${id}`);
  return "error" in result ? { error: result.error } : { ok: sentTo(form.to) };
}

// ─── Quotes ────────────────────────────────────────────────────────────────

/** Email a quote with its PDF. A draft is numbered and marked sent first, as "Mark as sent" does. */
export async function emailQuote(id: string, _: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["ADMIN", "MANAGER"]);
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const form = readComposer(formData);
  if ("error" in form) return { error: form.error };
  const quote = await db.quote.findUnique({ where: { id } });
  if (!quote || !["DRAFT", "SENT", "ACCEPTED"].includes(quote.status)) return { error: "This quote can't be emailed." };

  let subject = form.subject;
  let message = form.message;
  if (quote.status === "DRAFT") {
    await markQuoteSent(id, user.id);
    // The template said "Given when sent"; put the new number in wherever the draft had a placeholder.
    const sent = await db.quote.findUniqueOrThrow({ where: { id } });
    subject = subject.replaceAll("(number given when sent)", sent.number!);
    message = message.replaceAll("(number given when sent)", sent.number!);
  }
  const pdf = (await quotePdf(id))!;
  const result = await sendEmail({ kind: "QUOTE", ...form, subject, message, attachments: [pdf], links: { quoteId: id } }, ready.settings, user.id);
  revalidatePath("/quotes", "layout");
  revalidatePath(`/quotes/${id}`);
  revalidatePath("/crm", "layout");
  if ("error" in result) {
    return {
      error:
        quote.status === "DRAFT"
          ? `The quote is now marked as sent, but the email didn't go: ${result.error} Fix that and send it again from here.`
          : result.error,
    };
  }
  return { ok: sentTo(form.to) };
}

// ─── Payslips ──────────────────────────────────────────────────────────────

async function sendPayslip(payslipId: string, userId: string, settings: Awaited<ReturnType<typeof getSettings>>) {
  const p = await db.payslip.findUniqueOrThrow({
    where: { id: payslipId },
    include: { run: true, employee: { select: { firstName: true, workEmail: true } } },
  });
  const draft = payslipEmail({ firstName: p.employee.firstName, monthLabel: monthLabel(p.run.month), net: p.net, paidOn: p.run.paidOn }, settings);
  const pdf = (await payslipPdf(payslipId))!;
  return sendEmail({ kind: "PAYSLIP", to: [p.employee.workEmail], ...draft, attachments: [pdf], links: { payslipId } }, settings, userId);
}

async function finalisedRun(runId: string) {
  const run = await db.payrollRun.findUniqueOrThrow({ where: { id: runId } });
  return run.status === "DRAFT" ? null : run;
}

/** Email one person their payslip, to their work email. */
export async function emailPayslip(payslipId: string): Promise<FormState> {
  const user = await requireUser(["ADMIN"]);
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const slip = await db.payslip.findUniqueOrThrow({ where: { id: payslipId }, select: { runId: true } });
  const run = await finalisedRun(slip.runId);
  if (!run) return { error: "Finalize the payroll before emailing payslips." };
  const result = await sendPayslip(payslipId, user.id, ready.settings);
  revalidatePath(`/payroll/${run.month}`);
  return "error" in result ? { error: result.error } : { ok: "Sent." };
}

/** Email every payslip in a finalised month that hasn't gone out yet. */
export async function emailRunPayslips(runId: string): Promise<FormState> {
  const user = await requireUser(["ADMIN"]);
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const run = await finalisedRun(runId);
  if (!run) return { error: "Finalize the payroll before emailing payslips." };
  const waiting = await db.payslip.findMany({
    where: { runId, emails: { none: { status: "SENT" } } },
    select: { id: true, employee: { select: { firstName: true, lastName: true } } },
  });
  if (waiting.length === 0) return { ok: "Everyone already has this month's payslip." };
  const what = `${monthLabel(run.month)} payslips`;
  const started = await sendInBackground(`payslips:${runId}`, user.id, { what, href: `/payroll/${run.month}` }, async () => {
    const failed: string[] = [];
    for (const [i, p] of waiting.entries()) {
      const result = await sendPayslip(p.id, user.id, ready.settings);
      if ("error" in result) {
        failed.push(`${p.employee.firstName} ${p.employee.lastName}`.trim());
        // A wrong password or unreachable server fails every one the same way: stop and say why.
        if (failed.length === 1 && waiting.length > 1 && /password|reach/.test(result.error)) {
          return { sent: i, total: waiting.length, failed, stopped: result.error };
        }
      }
    }
    return { sent: waiting.length - failed.length, total: waiting.length, failed };
  });
  if (!started) return { error: "These payslips are already being sent. You'll get a note in your Inbox when they've gone." };
  return { ok: `Sending ${waiting.length} payslip${waiting.length === 1 ? "" : "s"}. You'll get a note in your Inbox when they've gone.` };
}

// ─── Interviews ────────────────────────────────────────────────────────────

/** Invite a candidate to an interview, with a calendar invite attached. */
export async function emailInterviewInvite(interviewId: string, _: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  if (!canRecruit(user)) return { error: "Only managers and admins can invite candidates." };
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const form = readComposer(formData);
  if ("error" in form) return { error: form.error };
  const interview = await db.interview.findUnique({
    where: { id: interviewId },
    include: { candidate: { include: { job: { select: { title: true } } } }, interviewer: { select: { name: true } } },
  });
  if (!interview || interview.status !== "SCHEDULED") return { error: "Only a booked interview can be sent." };
  const ics = calendarInvite({
    uid: `interview-${interview.id}@edubotics-one`,
    start: interview.scheduledAt,
    minutes: 45,
    title: `${interview.round} interview: ${interview.candidate.job.title}, ${ready.settings.companyName}`,
    description: `${interview.mode} interview with ${interview.interviewer.name}.`,
    location: interview.location,
    organizer: { name: ready.settings.mailFromName || ready.settings.companyName, email: ready.settings.mailFromAddress! },
  });
  const result = await sendEmail(
    {
      kind: "INTERVIEW_INVITE",
      ...form,
      attachments: [{ filename: "interview.ics", content: Buffer.from(ics), contentType: "text/calendar; charset=utf-8; method=PUBLISH" }],
      links: { interviewId },
    },
    ready.settings,
    user.id,
  );
  revalidatePath(`/recruitment/candidates/${interview.candidateId}`);
  return "error" in result ? { error: result.error } : { ok: sentTo(form.to) };
}

// ─── Workshop certificates ─────────────────────────────────────────────────

async function certificateForEmail(id: string) {
  return db.workshopCertificate.findUnique({
    where: { id },
    include: { registration: { include: { workshop: { select: { id: true, title: true, startDate: true, endDate: true, coordinatorId: true } } } } },
  });
}

/** Email one participant their certificate, from their registration page. */
export async function emailCertificate(id: string, _: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const cert = await certificateForEmail(id);
  if (!cert || !canManageWorkshop(user, cert.registration.workshop)) return { error: "Only whoever runs this workshop can send its certificates." };
  if (cert.status !== "ISSUED") return { error: "This certificate was cancelled." };
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const form = readComposer(formData);
  if ("error" in form) return { error: form.error };
  const pdf = (await certificatePdf(id))!;
  const result = await sendEmail({ kind: "CERTIFICATE", ...form, attachments: [pdf], links: { certificateId: id } }, ready.settings, user.id);
  revalidatePath(`/workshops/registrations/${cert.registrationId}`);
  revalidatePath(`/workshops/${cert.registration.workshopId}`, "layout");
  return "error" in result ? { error: result.error } : { ok: sentTo(form.to) };
}

/** Email a participant the receipt for one fee payment, from their registration page. */
export async function emailReceipt(id: string, _: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["ADMIN", "MANAGER"]);
  const p = await db.workshopPayment.findUnique({ where: { id }, include: { registration: { include: { workshop: true } } } });
  if (!p || !canManageWorkshop(user, p.registration.workshop)) return { error: "Only admins and managers can send fee receipts." };
  if (p.cancelledAt) return { error: "This receipt was cancelled." };
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const form = readComposer(formData);
  if ("error" in form) return { error: form.error };
  const pdf = (await receiptPdf(id))!;
  const result = await sendEmail({ kind: "RECEIPT", ...form, attachments: [pdf], links: { receiptId: id } }, ready.settings, user.id);
  revalidatePath(`/workshops/registrations/${p.registrationId}`);
  return "error" in result ? { error: result.error } : { ok: sentTo(form.to) };
}

/** Email every issued certificate of a workshop that hasn't gone out yet, to each participant's own address. */
export async function emailWorkshopCertificates(workshopId: string): Promise<FormState> {
  const user = await requireUser();
  const workshop = await db.workshop.findUnique({ where: { id: workshopId } });
  if (!workshop || !canManageWorkshop(user, workshop)) return { error: "Only whoever runs this workshop can send its certificates." };
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const waiting = await db.workshopCertificate.findMany({
    where: { status: "ISSUED", registration: { workshopId, status: "REGISTERED" }, emails: { none: { status: "SENT" } } },
    include: { registration: { select: { name: true, email: true } } },
    orderBy: { registration: { name: "asc" } },
  });
  const withEmail = waiting.filter((c) => c.registration.email);
  const noEmail = waiting.length - withEmail.length;
  if (withEmail.length === 0) {
    return noEmail
      ? { error: `${noEmail} certificate${noEmail === 1 ? " has" : "s have"} no email address to go to. Add them on each registration.` }
      : { ok: "Everyone with a certificate already has it by email." };
  }
  const dates = dateSpan(workshop);
  const settings = ready.settings;
  const started = await sendInBackground(`certificates:${workshopId}`, user.id, { what: `${workshop.title} certificates`, href: `/workshops/${workshopId}/certificates` }, async () => {
    const failed: string[] = [];
    for (const [i, c] of withEmail.entries()) {
      const draft = certificateEmail({ name: c.registration.name, workshop: workshop.title, dates, number: c.number }, user.name, settings);
      const pdf = (await certificatePdf(c.id))!;
      const result = await sendEmail(
        { kind: "CERTIFICATE", to: [c.registration.email!], ...draft, attachments: [pdf], links: { certificateId: c.id } },
        settings,
        user.id,
      );
      if ("error" in result) {
        failed.push(c.registration.name);
        // A wrong password or unreachable server fails every one the same way: stop and say why.
        if (failed.length === 1 && withEmail.length > 1 && /password|reach/.test(result.error)) {
          return { sent: i, total: withEmail.length, failed, stopped: result.error };
        }
      }
    }
    return { sent: withEmail.length - failed.length, total: withEmail.length, failed };
  });
  const missing = noEmail ? ` ${noEmail} without an email address will be skipped.` : "";
  if (!started) return { error: "These certificates are already being sent. You'll get a note in your Inbox when they've gone." };
  return { ok: `Sending ${withEmail.length} certificate${withEmail.length === 1 ? "" : "s"}. You'll get a note in your Inbox when they've gone.${missing}` };
}

// ─── HR letters ────────────────────────────────────────────────────────────

/** Email an issued HR letter, offer letter or ID card, with the PDF attached. */
export async function emailLetter(letterId: string, _: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["ADMIN", "HR"]);
  const letter = await db.hrLetter.findUnique({ where: { id: letterId }, select: { kind: true, status: true, employeeId: true, sourceId: true } });
  if (!letter || !canIssueKind(user.role, letter.kind)) return { error: "Letter not found." };
  if (letter.status !== "ISSUED") return { error: "Only the current copy of a letter can be emailed." };
  if (letter.employeeId && letter.employeeId === user.employee?.id) return { error: "Ask someone else to send your own letter." };
  const ready = await readySettings();
  if ("error" in ready) return { error: ready.error };
  const form = readComposer(formData);
  if ("error" in form) return { error: form.error };
  const pdf = (await letterPdf(letterId))!;
  const result = await sendEmail({ kind: "HR_LETTER", ...form, attachments: [pdf], links: { letterId } }, ready.settings, user.id);
  if (!("error" in result) && letter.kind === "RELIEVING" && letter.sourceId)
    await db.exitTask.updateMany({ where: { exitId: letter.sourceId, title: "Relieving and experience letter given", doneAt: null }, data: { doneAt: new Date(), doneById: user.id } });
  revalidatePath(`/hr/letters/${letterId}`);
  return "error" in result ? { error: result.error } : { ok: sentTo(form.to) };
}
