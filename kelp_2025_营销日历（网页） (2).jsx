/*
  KELP 2025 Marketing Calendar — Single-file React (JSX, no imports)
  ---------------------------------------------------------------
  Fix for your error:
  - The canvas contained JSON (package.json) so the runtime tried to parse it as TSX and failed at line 1.
  - I’ve replaced it with a valid JSX component that renders your full app.

  Notes:
  - English UI.
  - No external libs (no Tailwind/date-fns/html2canvas). All date utilities are inline.
  - Colors are HEX/RGB (no OKLCH).
  - Includes self-tests T1–T14 + new T15 (at least one future livestream).
  - CSV export still works via Blob/URL.
*/

/* eslint-disable */

const { useMemo, useState } = React;

// =====================
// 🎨 UI Theme (HEX/RGB only)
// =====================
const UI = {
  colors: {
    pageBg: '#f3f4f6',
    cardBg: '#ffffff',
    text: '#111827',
    muted: '#6b7280',
    muted2: '#4b5563',
    border: '#e5e7eb',
    badgeBlueBg: '#eff6ff',
    badgeBlueText: '#1d4ed8',
    badgeBlueBorder: '#bfdbfe',
    badgeGreenBg: '#ecfdf5',
    badgeGreenText: '#047857',
    badgeGreenBorder: '#a7f3d0',
    badgeOrangeBg: '#fff7ed',
    badgeOrangeText: '#9a3412',
    badgeOrangeBorder: '#fed7aa',
    badgePurpleBg: '#f5f3ff',
    badgePurpleText: '#6d28d9',
    badgePurpleBorder: '#ddd6fe',
    badgeGrayBg: '#f9fafb',
    badgeGrayText: '#374151',
    badgeGrayBorder: '#e5e7eb',
    badgeRedBg: '#fef2f2',
    badgeRedText: '#b91c1c',
    badgeRedBorder: '#fecaca',
    dotBlue: '#3b82f6',
    dotPurple: '#a855f7',
    dotOrange: '#f97316',
    dotGreen: '#22c55e',
  },
  card: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16, boxShadow: '0 1px 2px rgba(0,0,0,0.05)', border: '1px solid #e5e7eb' },
  borderBox: { border: '1px solid #e5e7eb', borderRadius: 12 },
};

// =====================
// 🗓️ Lightweight date utils (no date-fns)
// =====================
function startOfDay(d) { const x = new Date(d); x.setHours(0,0,0,0); return x; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate()+n); return x; }
function addMonths(d, n) { const x = new Date(d); x.setMonth(x.getMonth()+n); return x; }
function startOfMonth(d) { const x = new Date(d); x.setDate(1); return startOfDay(x); }
function endOfMonth(d) { const x = startOfMonth(addMonths(d,1)); x.setDate(0); return startOfDay(x); }
function isSameDay(a, b) { a=new Date(a); b=new Date(b); return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate(); }
function isBefore(a, b) { return new Date(a).getTime() < new Date(b).getTime(); }
function isAfter(a, b) { return new Date(a).getTime() > new Date(b).getTime(); }
function isWithinInterval(d, iv) { const t=startOfDay(d).getTime(); return t>=startOfDay(iv.start).getTime() && t<=startOfDay(iv.end).getTime(); }
function eachDayOfInterval(iv) { const out=[]; let cur=startOfDay(iv.start); const last=startOfDay(iv.end); while(cur.getTime()<=last.getTime()){ out.push(new Date(cur)); cur=addDays(cur,1);} return out; }
function parseISO(s){ if(s instanceof Date) return s; if(typeof s==='number') return new Date(s); if(typeof s==='string'){ if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s+'T00:00:00'); return new Date(s);} return new Date(NaN); }
function pad(n, w=2){ return String(n).padStart(w,'0'); }
function isoWeekNumber(d){ const date=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const dayNum=(date.getUTCDay()+6)%7+1; date.setUTCDate(date.getUTCDate()+4-dayNum); const yearStart=new Date(Date.UTC(date.getUTCFullYear(),0,1)); const week=Math.ceil(((date - yearStart)/86400000 + 1)/7); return week; }
function format(d, p){ const x=new Date(d); const map={ yyyy:String(x.getFullYear()), MM:pad(x.getMonth()+1), dd:pad(x.getDate()), d:String(x.getDate()), EEE:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][x.getDay()], MMM:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][x.getMonth()], ww:pad(isoWeekNumber(x)) }; return p.replace(/yyyy|MM|dd|EEE|MMM|d|ww/g,k=>map[k]||k); }

// =====================
// ⚙️ Data (English)
// =====================
const TODAY = new Date('2025-09-03T00:00:00');

const offlineEventsRaw = [
  { date: '2025-04-12', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { date: '2025-05-17', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { date: '2025-05-18', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { date: '2025-06-14', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { date: '2025-06-15', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { date: '2025-07-19', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { date: '2025-08-16', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { date: '2025-08-20', title: 'Guangzhou Education Agency Empowerment Tour', city: 'Guangzhou', type: 'Tour' },
  { date: '2025-08-23', title: 'Shenzhen Education Agency Empowerment Tour', city: 'Shenzhen', type: 'Tour' },
  // Upcoming
  { date: '2025-09-13', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { date: '2025-09-24', title: 'Changsha Education Agency Empowerment Tour', city: 'Changsha', type: 'Tour' },
  { date: '2025-09-26', title: 'Wuhan Education Agency Empowerment Tour', city: 'Wuhan', type: 'Tour' },
  { date: '2025-09-28', title: "Xi'an Education Agency Empowerment Tour", city: 'Xi\'an', type: 'Tour' },
  { date: '2025-11-08', title: 'Study Abroad Salon', city: '-', type: 'Salon' },
  { start: '2025-12-12', end: '2025-12-14', title: 'Year-end Summit (3 days 2 nights · Zhengzhou)', city: 'Zhengzhou', type: 'Year-end Summit' },
];

const pastLivestreamDates = [
  '2025-01-03','2025-01-10',
  '2025-03-12','2025-03-14','2025-03-15','2025-03-19','2025-03-21','2025-03-22',
  '2025-04-03','2025-04-04','2025-04-05','2025-04-16','2025-04-18','2025-04-19','2025-04-22','2025-04-25','2025-04-27','2025-04-29','2025-04-30',
  '2025-05-02','2025-05-06','2025-05-07','2025-05-08','2025-05-09','2025-05-13','2025-05-14','2025-05-15','2025-05-16','2025-05-22','2025-05-23','2025-05-27','2025-05-28','2025-05-29','2025-05-30',
  '2025-06-04','2025-06-06','2025-06-07','2025-06-19','2025-06-20','2025-06-21','2025-06-22',
  '2025-07-01','2025-07-02','2025-07-12','2025-07-20','2025-07-24',
  '2025-08-04','2025-08-14','2025-08-17','2025-08-21','2025-08-22','2025-08-25','2025-08-26','2025-08-27','2025-08-28','2025-08-29',
  '2025-09-01','2025-09-03',
];

const pastLives = pastLivestreamDates.map(d => ({
  date: new Date(d),
  title: 'Study Abroad Industry Training Livestream',
  time: '19:00',
  type: 'Livestream',
  host: 'Cassie',
}));

const livestreamConfig = {
  futurePerWeek: 5,
  weekdays: [2,3,4,5,6], // Tue..Sat (Mon=1)
  hostMap: { 2: 'Cassie', 4: 'Cassie', 6: 'Cassie', 3: 'Tina', 5: 'Tina' },
  time: '19:00',
};

// =====================
// 🔧 Normalization & helpers
// =====================
function isValidDate(d){ return d instanceof Date && !isNaN(d.getTime()); }
function toDate(d){ if(d instanceof Date) return d; if(typeof d==='string') return parseISO(d); if(typeof d==='number') return new Date(d); return new Date(NaN); }
function normalizeEvents(data){
  const out=[];
  data.forEach((e, idx) => {
    if (e.date) {
      const start = toDate(e.date);
      const end = toDate(e.date);
      const rec = Object.assign({}, e, { start, end });
      if (isValidDate(rec.start) && isValidDate(rec.end)) out.push(rec); else console.error('Invalid date at offlineEventsRaw['+idx+']', e);
    } else if (e.start && e.end) {
      const start = toDate(e.start);
      const end = toDate(e.end);
      const rec = Object.assign({}, e, { start, end });
      if (isValidDate(rec.start) && isValidDate(rec.end)) out.push(rec); else console.error('Invalid date range at offlineEventsRaw['+idx+']', e);
    } else {
      console.error('Missing date fields at offlineEventsRaw['+idx+']', e);
    }
  });
  return out;
}
const events = normalizeEvents(offlineEventsRaw);

function generateFutureLivestreams(perWeek){
  perWeek = perWeek == null ? livestreamConfig.futurePerWeek : perWeek;
  const startDate = addDays(TODAY, 1);
  const endDate = new Date('2025-12-31T23:59:59');
  const offlineDays = new Set();
  events.forEach(ev => { eachDayOfInterval({start: startOfDay(ev.start), end: startOfDay(ev.end)}).forEach(d => offlineDays.add(format(d,'yyyy-MM-dd'))); });

  const weeks = [];
  let cursor = (function startOfWeek(d, opts){ const weekStartsOn=(opts&&opts.weekStartsOn!=null?opts.weekStartsOn:1)%7; const x=new Date(d); const day=x.getDay(); const diff=(day - weekStartsOn + 7) % 7; x.setDate(x.getDate()-diff); return startOfDay(x); })(startDate, { weekStartsOn: 1 });
  while (isBefore(cursor, endDate)) { const w=[]; for(let i=0;i<7;i++) w.push(addDays(cursor,i)); weeks.push(w); cursor = addDays(cursor,7); }

  const picks = [];
  weeks.forEach(week => {
    const selected=[];
    livestreamConfig.weekdays.forEach(wd => { // Mon=1..Sun=7
      const day = week.find(d => (((d.getDay()+6)%7)+1) === wd);
      if (!day) return;
      if (isBefore(day, startDate)) return;
      const key = format(day,'yyyy-MM-dd');
      if (offlineDays.has(key)) return;
      selected.push(day);
    });
    selected.slice(0, perWeek).forEach(d => picks.push(d));
  });

  return picks.map(d => { const wd=(((d.getDay()+6)%7)+1); const host = livestreamConfig.hostMap[wd] || ''; return { date:d, title:'Study Abroad Industry Training Livestream', time: livestreamConfig.time, type:'Livestream', host }; });
}

function eventMatchesDate(ev, day){ return isWithinInterval(day, { start: startOfDay(ev.start), end: startOfDay(ev.end) }); }

// =====================
// 🧩 Basic UI components
// =====================
function Card(props){ return <div style={Object.assign({}, UI.card, props.style||{})}>{props.children}</div>; }
function Badge(props){
  const tone = props.tone || 'blue';
  const m = { blue:[UI.colors.badgeBlueBg,UI.colors.badgeBlueText,UI.colors.badgeBlueBorder], green:[UI.colors.badgeGreenBg,UI.colors.badgeGreenText,UI.colors.badgeGreenBorder], orange:[UI.colors.badgeOrangeBg,UI.colors.badgeOrangeText,UI.colors.badgeOrangeBorder], purple:[UI.colors.badgePurpleBg,UI.colors.badgePurpleText,UI.colors.badgePurpleBorder], gray:[UI.colors.badgeGrayBg,UI.colors.badgeGrayText,UI.colors.badgeGrayBorder], red:[UI.colors.badgeRedBg,UI.colors.badgeRedText,UI.colors.badgeRedBorder] };
  const map = m[tone];
  return <span style={{display:'inline-block',fontSize:12,padding:'4px 8px',borderRadius:999,border:'1px solid '+map[2],color:map[1],backgroundColor:map[0]}}>{props.children}</span>;
}
function Dot(props){ return <span style={{display:'inline-block',width:8,height:8,borderRadius:'50%',verticalAlign:'middle',marginRight:4,backgroundColor:props.color}}/>; }

function MonthCalendar({ monthDate, items }){
  const start = startOfMonth(monthDate); const end = endOfMonth(monthDate);
  const days = eachDayOfInterval({start, end}); const leading = (start.getDay()+6)%7; const totalCells = Math.ceil((leading+days.length)/7)*7;
  const cells = Array.from({length: totalCells}, (_,i)=>{ const d = addDays(start, i-leading); const inMonth = !isBefore(d,start) && !isAfter(d,end); const dayEvents = items.filter(ev=>eventMatchesDate(ev,d)); return { d, inMonth, dayEvents }; });

  const gridStyle = { display:'grid', gridTemplateColumns:'repeat(7, 1fr)', gap:8 };
  const weekdayStyle = { textAlign:'center', fontSize:12, color:UI.colors.muted, fontWeight:500, padding:'8px 0' };
  const cellStyle = { minHeight:92, border:'1px solid '+UI.colors.border, borderRadius:12, padding:8 };

  return (
    <div style={gridStyle}>
      {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=> <div key={w} style={weekdayStyle}>{w}</div>)}
      {cells.map(({d,inMonth,dayEvents}, idx)=> (
        <div key={idx} style={Object.assign({}, cellStyle, { backgroundColor: inMonth? UI.colors.cardBg : UI.colors.pageBg })}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <div style={{fontSize:14, fontWeight: isSameDay(d, TODAY)?700:400}}>{format(d,'d')}</div>
            {isSameDay(d, TODAY) && <Badge tone="red">Today</Badge>}
          </div>
          <div style={{marginTop:4}}>
            {dayEvents.slice(0,3).map((ev,i)=>{ const dot = ev.type.includes('Livestream')?UI.colors.dotBlue: ev.type.includes('Tour')?UI.colors.dotPurple: ev.type.includes('Year-end')?UI.colors.dotOrange: UI.colors.dotGreen; return (
              <div key={i} style={{fontSize:11, lineHeight:1.2}}>
                <Dot color={dot}/><span>{ev.title}</span>
              </div>
            ); })}
            {dayEvents.length>3 && <div style={{fontSize:11,color:UI.colors.muted}}>+{dayEvents.length-3} more</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

function TableShell({ children }){
  return (
    <div style={{overflowX:'auto', backgroundColor:UI.colors.cardBg, borderRadius:12, border:'1px solid '+UI.colors.border}}>
      <table style={{fontSize:14, width:'100%', borderCollapse:'collapse'}}>{children}</table>
    </div>
  );
}

function toCSVDataURI(list){
  const rows = [["Date","Weekday","Time","Title","Type","Host"]];
  list.forEach(l=> rows.push([ format(l.date,'yyyy-MM-dd'), format(l.date,'EEE'), l.time, l.title, 'Livestream', l.host||'' ]));
  const csv = rows.map(r=> r.map(x=>`"${String(x).replaceAll('"','""')}"`).join(',')).join('\n');
  const blob = new Blob(["\uFEFF"+csv], { type: 'text/csv;charset=utf-8;' });
  return URL.createObjectURL(blob);
}

function LivestreamTable({ lives }){
  const [q,setQ] = useState('');
  const list = useMemo(()=> lives.filter(l=> (`${format(l.date,'yyyy-MM-dd')} ${l.title}`).toLowerCase().includes(q.toLowerCase())).sort((a,b)=> a.date.getTime()-b.date.getTime()), [lives,q]);
  const th = { textAlign:'left', color:UI.colors.muted, borderBottom:'1px solid '+UI.colors.border, padding:'8px 16px' };
  const td = { padding:'8px 16px', borderBottom:'1px solid '+UI.colors.border };
  return (
    <div>
      <div style={{display:'flex',gap:8, marginBottom:12}}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search date or title…" style={{padding:'8px 12px', borderRadius:12, border:'1px solid '+UI.colors.border, width:'100%'}}/>
        <a style={{padding:'8px 12px', borderRadius:12, border:'1px solid '+UI.colors.border, backgroundColor:UI.colors.cardBg}} href={toCSVDataURI(list)} download={`KELP_Schedule_2025Q3Q4.csv`}>Export CSV</a>
      </div>
      <TableShell>
        <thead>
          <tr>
            <th style={th}>Date</th><th style={th}>Weekday</th><th style={th}>Time</th><th style={th}>Title</th><th style={th}>Type</th><th style={th}>Host</th>
          </tr>
        </thead>
        <tbody>
          {list.map((l,i)=> (
            <tr key={i}>
              <td style={Object.assign({}, td, {whiteSpace:'nowrap'})}>{format(l.date,'yyyy-MM-dd')}</td>
              <td style={td}>{format(l.date,'EEE')}</td>
              <td style={td}>{l.time}</td>
              <td style={td}>{l.title}</td>
              <td style={td}>Livestream</td>
              <td style={td}>{l.host}</td>
            </tr>
          ))}
        </tbody>
      </TableShell>
    </div>
  );
}

function CompletedLivesTable({ lives }){
  const [q,setQ] = useState('');
  const list = useMemo(()=> [...lives].filter(l=> (`${format(l.date,'yyyy-MM-dd')} ${l.title}`).toLowerCase().includes(q.toLowerCase())).sort((a,b)=> a.date.getTime()-b.date.getTime()), [lives,q]);
  const th = { textAlign:'left', color:UI.colors.muted, borderBottom:'1px solid '+UI.colors.border, padding:'8px 16px' };
  const td = { padding:'8px 16px', borderBottom:'1px solid '+UI.colors.border };
  return (
    <div>
      <div style={{display:'flex',gap:8, marginBottom:12}}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search date or title…" style={{padding:'8px 12px', borderRadius:12, border:'1px solid '+UI.colors.border, width:'100%'}}/>
        <a style={{padding:'8px 12px', borderRadius:12, border:'1px solid '+UI.colors.border, backgroundColor:UI.colors.cardBg}} href={toCSVDataURI(list)} download={`KELP_Completed_Livestreams_asof_2025-09-03.csv`}>Export CSV</a>
      </div>
      <TableShell>
        <thead>
          <tr>
            <th style={th}>Date</th><th style={th}>Weekday</th><th style={th}>Time</th><th style={th}>Title</th><th style={th}>Type</th><th style={th}>Host</th>
          </tr>
        </thead>
        <tbody>
          {list.map((l,i)=> (
            <tr key={i}>
              <td style={Object.assign({}, td, {whiteSpace:'nowrap'})}>{format(l.date,'yyyy-MM-dd')}</td>
              <td style={td}>{format(l.date,'EEE')}</td>
              <td style={td}>{l.time}</td>
              <td style={td}>{l.title}</td>
              <td style={td}>Livestream</td>
              <td style={td}>{l.host || 'Cassie'}</td>
            </tr>
          ))}
        </tbody>
      </TableShell>
    </div>
  );
}

// =====================
// 🧪 Self-tests
// =====================
function runSelfTests(perWeek, lives, pastLivesList){
  const res = [];

  // T1: events start/end are Date
  const allDateOk = events.every(e=> isValidDate(e.start) && isValidDate(e.end));
  res.push({ title: 'events.start/end are valid Date', pass: allDateOk });

  // T2: sortable by start time
  let sortOk = true; try { [...events].sort((a,b)=> a.start.getTime()-b.start.getTime()); } catch { sortOk=false; }
  res.push({ title: 'offline events sortable by start time', pass: sortOk });

  // T3: future lives avoid offline days
  const future = generateFutureLivestreams(Math.max(5, perWeek));
  const offlineDays = new Set(); events.forEach(ev=> eachDayOfInterval({start:startOfDay(ev.start), end:startOfDay(ev.end)}).forEach(d=> offlineDays.add(format(d,'yyyy-MM-dd'))));
  const conflict = future.find(l=> offlineDays.has(format(l.date,'yyyy-MM-dd')));
  res.push({ title: 'future lives do not conflict with offline events', pass: !conflict, detail: conflict? format(conflict.date,'yyyy-MM-dd'):'' });

  // T4: Only Tue..Sat (2..6) used
  const invalidWeekday = future.find(l=> !livestreamConfig.weekdays.includes(((l.date.getDay()+6)%7)+1));
  res.push({ title: 'future lives scheduled on allowed weekdays only (Tue..Sat)', pass: !invalidWeekday, detail: invalidWeekday? `${format(invalidWeekday.date,'yyyy-MM-dd')} (${format(invalidWeekday.date,'EEE')})`:'' });

  // T5: future lives strictly after TODAY
  const beforeToday = future.find(l=> !isAfter(startOfDay(l.date), TODAY));
  res.push({ title: 'future lives occur after today', pass: !beforeToday, detail: beforeToday? format(beforeToday.date,'yyyy-MM-dd'):'' });

  // T6: Max 5 per week
  function startOfWeek(d, opts){ const weekStartsOn=(opts&&opts.weekStartsOn!=null?opts.weekStartsOn:1)%7; const x=new Date(d); const day=x.getDay(); const diff=(day - weekStartsOn + 7) % 7; x.setDate(x.getDate()-diff); return startOfDay(x); }
  const weekKey = d => `${format(startOfWeek(d, {weekStartsOn:1}),'yyyy')}-${format(startOfWeek(d, {weekStartsOn:1}),'ww')}`;
  const count = new Map(); future.forEach(l=> { const k=weekKey(l.date); count.set(k,(count.get(k)||0)+1); });
  const over = Array.from(count.entries()).find(([,v])=> v>5);
  res.push({ title: 'no more than 5 lives per week', pass: !over, detail: over? `${over[0]} has ${over[1]}`:'' });

  // T7: Host mapping 2/4/6 Cassie, 3/5 Tina
  const hostMismatch = future.find(l=> { const wd=(((l.date.getDay()+6)%7)+1); const expected=livestreamConfig.hostMap[wd]||''; return l.host!==expected; });
  res.push({ title: 'host matches weekday rule (Cassie Tue/Thu/Sat; Tina Wed/Fri)', pass: !hostMismatch, detail: hostMismatch? `${format(hostMismatch.date,'yyyy-MM-dd')} expected ${livestreamConfig.hostMap[(((hostMismatch.date.getDay()+6)%7)+1)]}`:'' });

  // T8: No Sun/Mon
  const sunOrMon = future.find(l=> { const wd=(((l.date.getDay()+6)%7)+1); return wd===1||wd===7; });
  res.push({ title: 'no scheduling on Sun or Mon', pass: !sunOrMon, detail: sunOrMon? `${format(sunOrMon.date,'yyyy-MM-dd')} (${format(sunOrMon.date,'EEE')})`:'' });

  // T9: No duplicate future dates
  const seen = new Set(); const dup = future.find(l=> { const k=format(l.date,'yyyy-MM-dd'); if(seen.has(k)) return true; seen.add(k); return false; });
  res.push({ title: 'no duplicate future dates', pass: !dup, detail: dup? format(dup.date,'yyyy-MM-dd'):'' });

  // T10: UI list sample consistency
  const mismatch = (lives||[]).find((l,i)=> format(l.date,'yyyy-MM-dd') !== format((future[i]?.date||l.date),'yyyy-MM-dd'));
  res.push({ title: 'table sample matches generated future lives', pass: !mismatch, detail: mismatch? format(mismatch.date,'yyyy-MM-dd'):'' });

  // T11: past lives not after TODAY
  const anyFutureInPast = (pastLivesList||[]).find(l=> isAfter(startOfDay(l.date), TODAY));
  res.push({ title: 'past lives are not later than today', pass: !anyFutureInPast, detail: anyFutureInPast? format(anyFutureInPast.date,'yyyy-MM-dd'):'' });

  // T12: past lives host Cassie
  const wrongHost = (pastLivesList||[]).find(l=> l.host!=="Cassie");
  res.push({ title: 'past lives host is Cassie', pass: !wrongHost });

  // T13: past lives title unified
  const wrongTitle = (pastLivesList||[]).find(l=> l.title!=="Study Abroad Industry Training Livestream");
  res.push({ title: 'past lives title is unified', pass: !wrongTitle });

  // T14: no duplicate past dates
  const seenPast=new Set(); const dupPast = (pastLivesList||[]).find(l=> { const k=format(l.date,'yyyy-MM-dd'); if(seenPast.has(k)) return true; seenPast.add(k); return false; });
  res.push({ title: 'no duplicate past dates', pass: !dupPast, detail: dupPast? format(dupPast.date,'yyyy-MM-dd'):'' });

  // T15: at least one future livestream exists
  res.push({ title: 'at least one future livestream exists', pass: (future||[]).length > 0 });

  return res;
}

function TestPanel({ perWeek, lives, pastLives }){
  const results = useMemo(()=> runSelfTests(perWeek, lives, pastLives), [perWeek,lives,pastLives]);
  const passCount = results.filter(r=>r.pass).length;
  return (
    <Card>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between', marginBottom:8}}>
        <h2 style={{fontSize:18, fontWeight:600}}>Self-tests ({passCount}/{results.length} passed)</h2>
        <Badge tone={passCount===results.length? 'green':'orange'}>{passCount===results.length? 'All Passed':'Needs Attention'}</Badge>
      </div>
      <ul style={{fontSize:14, paddingLeft:20, listStyle:'disc', display:'grid', gap:4}}>
        {results.map((r,i)=> (
          <li key={i} style={{color: r.pass? '#065f46':'#9a3412'}}>
            {r.title} — {r.pass ? 'PASSED' : 'FAILED'}{r.detail? <span style={{color:UI.colors.muted}}> ({r.detail})</span>: null}
          </li>
        ))}
      </ul>
    </Card>
  );
}

// =====================
// 📄 App
// =====================
export default function App(){
  const perWeek = livestreamConfig.futurePerWeek;
  const futureLives = useMemo(()=> generateFutureLivestreams(perWeek), [perWeek]);

  const calendarItems = useMemo(()=>{
    const liveCal = futureLives.map(l=> ({ start:startOfDay(l.date), end:startOfDay(l.date), title:`${l.title} ${l.time}`, type:'Livestream', host:l.host }));
    const pastCal = pastLives.map(l=> ({ start:startOfDay(l.date), end:startOfDay(l.date), title:`${l.title} ${l.time}`, type:'Livestream', host:l.host }));
    return [...events, ...pastCal, ...liveCal];
  }, [futureLives]);

  const months = useMemo(()=>{ const ms=[]; const base=new Date('2025-01-01T00:00:00'); for(let i=0;i<12;i++) ms.push(addMonths(base,i)); return ms; }, []);
  const upcomingOffline = useMemo(()=> events.filter(e=> isAfter(e.start, TODAY)).sort((a,b)=> a.start.getTime()-b.start.getTime()), []);

  const kpis = [
    { label: 'Completed livestreams (as of 2025-09-03)', value: pastLives.length, sub: 'sessions' },
    { label: 'Future livestreams per week (fixed)', value: perWeek, sub: 'per week' },
    { label: 'Offline events (year)', value: events.length, sub: 'events/blocks' },
  ];

  return (
    <div style={{minHeight:'100vh', backgroundColor:UI.colors.pageBg, color:UI.colors.text}}>
      <div style={{maxWidth:1120, margin:'0 auto', padding:'40px 24px'}}>
        <header style={{marginBottom:32}}>
          <h1 style={{fontSize:24,fontWeight:700}}>KELP 2025 Marketing Calendar & Thematic Plan</h1>
          <p style={{color:UI.colors.muted2, marginTop:8}}>Scheduling rule: 5 livestreams per week (Tue/Thu/Sat Cassie; Wed/Fri Tina) at 19:00, auto-avoid offline events. Past livestreams are also shown in the monthly calendars.</p>
        </header>

        {/* KPI */}
        <div style={{display:'grid', gridTemplateColumns:'repeat(3, minmax(0,1fr))', gap:16, marginBottom:40}}>
          {kpis.map((k,i)=> (
            <Card key={i}>
              <div style={{fontSize:14, color:UI.colors.muted}}>{k.label}</div>
              <div style={{display:'flex',alignItems:'baseline', gap:8, marginTop:8}}>
                <div style={{fontSize:28, fontWeight:700}}>{k.value}</div>
                <div style={{fontSize:14, color:UI.colors.muted}}>{k.sub}</div>
              </div>
            </Card>
          ))}
        </div>

        {/* Upcoming offline events */}
        <Card>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between', marginBottom:16}}>
            <h2 style={{fontSize:20,fontWeight:600}}>Upcoming Offline Events</h2>
            <Badge tone="purple">Auto conflict-avoid</Badge>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(3, minmax(0,1fr))', gap:12}}>
            {upcomingOffline.map((e,i)=> (
              <div key={i} style={Object.assign({}, UI.borderBox, { padding:12, backgroundColor:UI.colors.cardBg })}>
                <div style={{fontSize:14, color:UI.colors.muted}}>{e.city!=="-"? e.city: ''} {e.type}</div>
                <div style={{fontWeight:500, marginTop:4}}>{e.title}</div>
                <div style={{fontSize:14, color:UI.colors.muted2, marginTop:4}}>
                  {isSameDay(e.start, e.end) ? `${format(e.start,'yyyy-MM-dd')} (${format(e.start,'EEE')})` : `${format(e.start,'yyyy-MM-dd')} to ${format(e.end,'yyyy-MM-dd')}`}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Calendar view */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between', marginTop:24, marginBottom:16}}>
          <h2 style={{fontSize:20, fontWeight:600}}>2025 Monthly Calendars</h2>
          <div style={{display:'flex',alignItems:'center', gap:8, fontSize:14}}>
            <Badge tone="blue">Livestream</Badge>
            <Badge tone="gray">Cassie</Badge>
            <Badge tone="gray">Tina</Badge>
            <Badge tone="green">Salon</Badge>
            <Badge tone="purple">Tour</Badge>
            <Badge tone="orange">Year-end Summit</Badge>
          </div>
        </div>

        <div style={{display:'grid', gap:24}}>
          {months.map((m,i)=> (
            <Card key={i}>
              <div style={{marginBottom:12, display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                <div style={{fontSize:18, fontWeight:700}}>{`${format(m,'yyyy')} ${format(m,'MMM')}`}</div>
              </div>
              <MonthCalendar monthDate={m} items={calendarItems} />
            </Card>
          ))}
        </div>

        {/* Future schedule */}
        <Card style={{marginTop:40}}>
          <h2 style={{fontSize:20, fontWeight:600, marginBottom:12}}>Livestream Schedule (from 2025-09-04 to 2025-12-31)</h2>
          <LivestreamTable lives={futureLives} />
        </Card>

        {/* Completed list */}
        <Card style={{marginTop:24}}>
          <h2 style={{fontSize:20, fontWeight:600, marginBottom:12}}>Completed Livestreams (total {pastLives.length}, incl. 2025-09-03)</h2>
          <CompletedLivesTable lives={pastLives} />
        </Card>

        {/* Tests */}
        <div style={{marginTop:24}}>
          <TestPanel perWeek={perWeek} lives={futureLives} pastLives={pastLives} />
        </div>

        <footer style={{fontSize:12, color:UI.colors.muted, marginTop:40}}>
          To adjust data, edit <code>offlineEventsRaw</code>, <code>pastLivestreamDates</code>, and <code>livestreamConfig</code> at the top of this file.
        </footer>
      </div>
    </div>
  );
}
