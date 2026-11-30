import React, { useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api, type Dashboard, type Menu } from './api';
import { Icon } from './Icon';
import { Badge, Button, Card } from './ui';
import { C, radius } from './theme';

type Props = {
  token: string;
  dashboard: Dashboard | null;
  dashboardError: string;
  menu: Menu | null;
  refreshing: boolean;
  onRefresh: () => void;
  onOpen: (path: string, title: string) => void;
};

/** Shortcuts on Home, shown only when the person's menu has the page. */
const SHORTCUTS = [
  { href: '/hr/leave', label: 'My leave', icon: 'palm' },
  { href: '/timesheets', label: 'Timesheet', icon: 'clock' },
  { href: '/expenses', label: 'Expenses', icon: 'receipt' },
  { href: '/payroll/my', label: 'My payslips', icon: 'payslip' },
  { href: '/calendar', label: 'Calendar', icon: 'calendar' },
  { href: '/crm/activities', label: 'Follow-ups', icon: 'handshake' },
];

const time = (v?: string | null) => (v ? new Date(v).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '–');
const dateLabel = (v: string) => new Date(`${v}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export function Home({ token, dashboard, dashboardError, menu, refreshing, onRefresh, onOpen }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pages = new Set(menu?.groups.flatMap((g) => g.items.map((i) => i.href)) ?? []);
  const att = dashboard?.attendance;
  const open = att?.openSession ?? null;
  const worked = (att?.sessions ?? []).reduce((sum, x) => sum + ((x.checkOut ? new Date(x.checkOut).getTime() : Date.now()) - new Date(x.checkIn).getTime()), 0) / 36e5;
  const waiting = [
    { n: menu?.counts.approvals ?? 0, label: 'to approve', href: '/approvals', title: 'Approvals' },
    { n: menu?.counts.inbox ?? 0, label: 'unread in Inbox', href: '/inbox', title: 'Inbox' },
    { n: menu?.counts.messages ?? 0, label: 'unread messages', href: '/messages', title: 'Messages' },
  ].filter((w) => w.n > 0 && pages.has(w.href));

  async function attendance(action: 'check-in' | 'check-out') {
    setBusy(true); setError('');
    try {
      const result = await api<{ message: string }>('/api/mobile/attendance', token, { method: 'POST', body: JSON.stringify({ action }) });
      onRefresh();
      Alert.alert(action === 'check-in' ? 'Checked in' : 'Checked out', result.message);
    } catch (e) { setError(e instanceof Error ? e.message : 'Attendance could not be saved. Try again.'); }
    finally { setBusy(false); }
  }

  const name = dashboard?.user.name.split(/\s+/)[0] ?? '';
  return (
    <ScrollView style={st.page} contentContainerStyle={st.scroll} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.action} />}>
      {/* Dealwren-style header: greeting on the page, company and date underneath. */}
      <View style={st.head}>
        <Text style={st.hello}>{greeting()}{name ? `, ${name}` : ''}</Text>
        <Text style={st.headSub}>{dashboard ? `${dateLabel(dashboard.date)} · ` : ''}{menu?.company ?? 'Orbit'}</Text>
      </View>

      {dashboard ? (
        <View style={[st.hero, open ? st.heroOn : st.heroOff]}>
          <View style={st.row}>
            <Text style={[st.heroLabel, open && st.heroLabelOn]}>Today's attendance</Text>
            <View style={[st.pill, open ? st.pillOn : st.pillOff]}>
              <Text style={[st.pillText, { color: open ? C.ink : C.muted }]}>{open ? 'Working' : 'Off'}</Text>
            </View>
          </View>
          {/* The big number, with the decimal in a lighter shade, as on the reference. */}
          <Text style={[st.hours, open && st.hoursOn]} accessibilityLabel={`${worked.toFixed(1)} hours today`}>
            {Math.floor(worked)}<Text style={[st.hoursDec, open && st.hoursDecOn]}>.{worked.toFixed(1).split('.')[1]}</Text>
            <Text style={[st.hoursUnit, open && st.hoursUnitOn]}>  hours today</Text>
          </Text>
          <Text style={[st.heroSub, open && st.heroSubOn]}>{open ? `Checked in at ${time(open.checkIn)}` : att?.sessions.length ? 'Checked out' : 'Not checked in yet'}</Text>
          <Button label={open ? 'Check out' : 'Check in'} kind={open ? 'secondary' : 'primary'} busy={busy} onPress={() => attendance(open ? 'check-out' : 'check-in')} style={{ marginTop: 14 }} />
          {att && att.sessions.length > 0 && (
            <View style={st.sessions}>
              {att.sessions.map((x, i) => (
                <Text key={x.id} style={[st.session, open && st.heroSubOn]}>Session {i + 1}: {time(x.checkIn)} to {x.checkOut ? time(x.checkOut) : 'now'}</Text>
              ))}
            </View>
          )}
          {error ? <Text style={[st.error, open && { color: '#fff' }]}>{error}</Text> : null}
        </View>
      ) : dashboardError ? (
        <Card style={st.block}><Text style={st.muted}>{dashboardError}</Text></Card>
      ) : null}

      {waiting.length > 0 && (
        <View style={st.waitCard}>
          <Text style={st.waitTitle}>Waiting on you</Text>
          {waiting.map((w) => (
            <Pressable key={w.href} onPress={() => onOpen(w.href, w.title)} style={({ pressed }) => [st.waitRow, pressed && { opacity: 0.7 }]} accessibilityRole="button">
              <View style={st.waitCount}><Text style={st.waitCountText}>{w.n > 99 ? '99+' : w.n}</Text></View>
              <Text style={st.waitText}>{w.label}</Text>
              <Icon name="chevron" color={C.onDarkMuted} size={18} />
            </Pressable>
          ))}
        </View>
      )}

      <Text style={st.section}>Shortcuts</Text>
      <View style={st.grid}>
        {SHORTCUTS.filter((x) => pages.has(x.href)).map((x) => (
          <Pressable key={x.href} onPress={() => onOpen(x.href, x.label)} style={({ pressed }) => [st.tile, pressed && { opacity: 0.7 }]} accessibilityRole="button">
            <View style={st.tileIcon}><Icon name={x.icon} color={C.orangeText} size={20} /></View>
            <Text style={st.tileLabel}>{x.label}</Text>
          </Pressable>
        ))}
      </View>
      {dashboard && dashboard.attendance.pendingLeave > 0 && (
        <View style={st.note}><Badge n={dashboard.attendance.pendingLeave} /><Text style={st.noteText}>leave request{dashboard.attendance.pendingLeave === 1 ? '' : 's'} waiting for a decision</Text></View>
      )}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.page },
  scroll: { padding: 16, paddingBottom: 28 },
  head: { marginBottom: 16, marginTop: 4 },
  hello: { color: C.ink, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  headSub: { color: C.muted, fontSize: 14, marginTop: 4 },
  block: { marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  muted: { color: C.muted, fontSize: 14, marginTop: 4 },
  // Attendance card: white while off, the orange accent tile while you're working (white only on the big number).
  hero: { borderRadius: radius.card, padding: 18, marginBottom: 14 },
  heroOff: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line },
  heroOn: { backgroundColor: C.orange },
  heroLabel: { color: C.ink, fontSize: 15, fontWeight: '700' },
  heroLabelOn: { color: C.ink },
  heroSub: { color: C.muted, fontSize: 14 },
  heroSubOn: { color: C.ink },
  pill: { borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  pillOn: { backgroundColor: '#fff' },
  pillOff: { backgroundColor: C.grey },
  pillText: { fontSize: 12, fontWeight: '800' },
  hours: { color: C.ink, fontSize: 52, fontWeight: '800', letterSpacing: -1.5, marginTop: 10, marginBottom: 2 },
  hoursOn: { color: '#fff' },
  hoursDec: { color: '#a8a59e' },
  hoursDecOn: { color: '#fde0cc' },
  hoursUnit: { color: C.muted, fontSize: 15, fontWeight: '600', letterSpacing: 0 },
  hoursUnitOn: { color: C.ink },
  sessions: { marginTop: 12, gap: 4 },
  session: { color: C.muted, fontSize: 13 },
  error: { color: C.red, fontSize: 14, marginTop: 10 },
  // Waiting on you: the near-black highlight card.
  waitCard: { backgroundColor: C.dark, borderRadius: radius.card, padding: 18, marginBottom: 14 },
  waitTitle: { color: '#fff', fontSize: 16, fontWeight: '800', marginBottom: 4 },
  waitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderTopWidth: 1, borderTopColor: '#2a2a2a', marginTop: 6 },
  waitCount: { minWidth: 34, height: 26, borderRadius: 13, paddingHorizontal: 8, backgroundColor: C.orange, alignItems: 'center', justifyContent: 'center' },
  waitCountText: { color: C.ink, fontSize: 13, fontWeight: '800' },
  waitText: { flex: 1, color: '#fff', fontSize: 15, fontWeight: '600' },
  section: { color: C.ink, fontSize: 17, fontWeight: '800', marginBottom: 10, marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '31%', flexGrow: 1, minHeight: 92, backgroundColor: C.card, borderRadius: radius.card, padding: 14, justifyContent: 'space-between' },
  tileIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.tint, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { color: C.ink, fontSize: 13, fontWeight: '700', marginTop: 8 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  noteText: { color: C.muted, fontSize: 14 },
});
