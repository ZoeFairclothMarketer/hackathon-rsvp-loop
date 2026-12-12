// n8n Code node: "Build Update" (mode: run once for all items)
// Input: every row of the rsvp_responses table (the newest tap is already in it).
// Output: one Telegram message per organiser group.

// ===== EDIT HERE =====
const CAP = 100;            // seats
const TOTAL_APPROVED = 200; // approved builders; raise it when you approve a new batch
const CHAT_IDS = ['-100YOUR_ORGANISER_GROUP_ID'];
// =====================

const latest = $('Extract Response').first().json;
const rows = $input.all().map(i => i.json).sort((a, b) => (a.id || 0) - (b.id || 0));

// Latest tap per email wins. Remember what this person had before, to describe the change.
const byEmail = {};
let prevChoice = null;
rows.forEach((r, idx) => {
  if (!r.email) return; // status pings have no email
  if (idx === rows.length - 1 && r.email === latest.email) prevChoice = byEmail[r.email] || null;
  byEmail[r.email] = r.choice;
});

let confirmed = 0;
let away = 0;
for (const c of Object.values(byEmail)) {
  if (c === 'away') away++;
  else if (c === 'confirm') confirmed++;
}

const noReply = Math.max(0, TOTAL_APPROVED - confirmed - away);
const pct = Math.round(confirmed / CAP * 100);
const filled = Math.min(10, Math.round(confirmed / CAP * 10));
const bar = '▓'.repeat(filled) + '░'.repeat(10 - filled);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const who = esc(latest.email || 'someone');
const repeat = prevChoice && prevChoice === latest.choice;

let head;
if (latest.choice === 'status') head = '📊 Status update: ' + TOTAL_APPROVED + ' builders approved';
else if (repeat && latest.choice === 'confirm') head = '🔁 Already confirmed, tapped again (not counted twice): ' + who;
else if (repeat && latest.choice === 'away') head = '🔁 Already gave their spot away, tapped again: ' + who;
else if (latest.choice === 'away') head = (prevChoice === 'confirm' ? '❌ Was confirmed, now gave their spot away: ' : '❌ Gave their spot away: ') + who;
else if (latest.choice === 'unconfirmed') head = '↩️ Unconfirmed (removed from the list): ' + who;
else head = (prevChoice === 'away' ? '✅ Changed their mind, spot confirmed: ' : '✅ Spot confirmed: ') + who;

const lines = [head, '', '<b>' + confirmed + ' / ' + CAP + '</b> confirmed (' + pct + '% of cap)', bar];
lines.push(confirmed >= CAP ? '🚨 <b>Cap reached.</b>' : (CAP - confirmed) + ' spots left before the cap');
lines.push('Gave spot away: ' + away + ' · No reply: ' + noReply + ' of ' + TOTAL_APPROVED);

const text = lines.join('\n');
return CHAT_IDS.map(id => ({ json: { chat_id: id, text } }));
