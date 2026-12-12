# Setup

## beehiiv

1. **Segment** of approved builders, for example everyone with a tag like `hack-approved-batch-N`.
2. **Onboarding automation** triggered when someone enters that segment: wait 1 hour, send "You're in" with the builder pack and rules, wait a few hours, send "Confirm your spot" with a deadline.
3. **The confirm email** contains a poll with two choices, for example `CONFIRM MY SPOT` and `I CAN'T MAKE IT, GIVE MY SPOT AWAY`.
4. **Three automations** on that poll (trigger: poll submission, conditions: the `poll_id` and the `poll_choice_id`):
   - CONFIRM: webhook step POST to `https://YOUR-N8N-HOST/webhook/rsvp-poll?choice=confirm`
   - GIVE AWAY: webhook step POST to `https://YOUR-N8N-HOST/webhook/rsvp-poll?choice=away`
   - CONFIRM: send a short "Spot confirmed, see you there" email with what to bring
5. Publish all of them in the beehiiv UI.

## n8n

**Data table `rsvp_responses`**: string columns `email`, `choice`, `received_at`. Rows are only ever inserted, never updated, so you keep a full history.

**Workflow**

1. Webhook POST `rsvp-poll`, respond immediately.
2. Code: [`extract-response.js`](extract-response.js).
3. Data table insert into `rsvp_responses`.
4. Data table get all rows (set *Execute Once* on).
5. Code: [`build-update.js`](build-update.js). Set `CAP`, `TOTAL_APPROVED` and `CHAT_IDS` at the top.
6. Telegram send message to `{{ $json.chat_id }}` with `{{ $json.text }}`, parse mode HTML. Set *On Error* to continue so one broken group doesn't stop the others.

**Manual extras the same webhook supports**

- `?choice=status` with no email: reposts the current count, for example after you raise `TOTAL_APPROVED` when a new batch is approved.
- `?choice=unconfirmed` with an email: removes someone from the confirmed count.
