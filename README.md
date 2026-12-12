# Hackathon RSVP confirmation loop

Free hackathons have a no-show problem: you approve twice as many people as you have seats and have no idea who's actually coming. This loop asks every approved builder to confirm or give their spot away with one tap in an email, then shows the organising team a live count in Telegram, so you know when to approve more people and when to stop.

Built with Claude by [Zoe Faircloth](https://x.com/ZoeCatherineF).

## How it works

```mermaid
flowchart LR
  A[Approved on Luma] --> B[beehiiv: tagged<br/>into a segment]
  B --> C[Email: you're in +<br/>builder pack]
  C --> D[Email: confirm your spot<br/>poll with 2 buttons]
  D -->|CONFIRM| E[beehiiv automation<br/>webhook step]
  D -->|GIVE SPOT AWAY| E
  E --> F[n8n: log tap,<br/>dedupe per email]
  F --> G[Telegram: 80 / 100<br/>▓▓▓▓▓▓▓▓░░]
  E --> H[Email: spot confirmed]
```

1. **Onboard.** Approved builders are imported into beehiiv with a batch tag. An automation on that segment sends "you're in" plus the builder pack, waits, then sends "confirm your spot" with a deadline.
2. **One tap.** The confirm email is a beehiiv poll with two choices. No form, no log-in.
3. **Fan out.** One beehiiv automation per poll choice. Each has a webhook step that POSTs to n8n with `?choice=confirm` or `?choice=away`. A third automation sends the "spot confirmed" email.
4. **Count properly.** n8n logs every tap, then recounts from the whole log with the latest tap per email winning. Tapping twice isn't counted twice, and changing your mind moves you between the columns.
5. **Tell the team.** Every tap posts the running count, a progress bar, spots left before the cap, and how many haven't replied, to the organiser groups in Telegram.

## Set it up

See [`n8n/README.md`](n8n/README.md) for the beehiiv automations, the data table and the workflow.

## Gotchas we hit

- **beehiiv's webhook step sends the email as `subscriber_email`**, not `email` or a nested `subscriber.email`. The extract step checks all of them anyway.
- **Poll triggers need both `poll_id` and `poll_choice_id`** to fire on a specific answer.
- **Automations created through the beehiiv API are saved as drafts.** Someone has to press Publish in the beehiiv UI, and do it again after every API edit.
- **Poll wording locks once the email has been sent.** Get the button labels right first.
- Never send the confirm email to "all subscribers". Target the approved-builders segment and check the recipient count before you press send.

## What we'd change

- Send the confirm email earlier, so there's time for two rounds of approvals from the reserve list.
- Show the live count on a small page as well, so people outside Telegram can see it.
