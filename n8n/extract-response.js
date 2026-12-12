// n8n Code node: "Extract Response" (mode: run once for all items)
// Input: POST from a beehiiv automation webhook step, with ?choice=confirm|away|unconfirmed|status.

const out = [];
for (const item of $input.all()) {
  const j = item.json || {};
  const b = j.body || {};

  const raw = String(j.query?.choice || b.choice || '').toLowerCase();
  const choice = ['away', 'unconfirmed', 'status'].includes(raw) ? raw : 'confirm';

  // beehiiv sends `subscriber_email`; the others are fallbacks for other senders
  const email = choice === 'status'
    ? ''
    : (b.subscriber_email || b.email || b.data?.email || b.subscriber?.email || '');

  out.push({ json: {
    email: String(email).trim().toLowerCase(),
    choice,
    received_at: new Date().toISOString()
  } });
}
return out;
