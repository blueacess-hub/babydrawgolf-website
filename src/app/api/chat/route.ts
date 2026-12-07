import offer from '@/data/grand-opening.json';
import giftCards from '@/data/gift-cards.json';
import { NextRequest, NextResponse } from 'next/server';

// Moonshot AI (Kimi) — OpenAI-compatible chat completions API.
// Register at platform.moonshot.ai (international) or platform.moonshot.cn
// (China); if the key is from the .cn platform, set MOONSHOT_BASE_URL to
// https://api.moonshot.cn/v1
const MOONSHOT_API_KEY = process.env.MOONSHOT_API_KEY || '';
const MOONSHOT_BASE_URL = process.env.MOONSHOT_BASE_URL || 'https://api.moonshot.ai/v1';
const MOONSHOT_MODEL = process.env.MOONSHOT_MODEL || 'moonshot-v1-8k';
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_OWNER_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';

const SYSTEM_PROMPT = `You are "Caddie", the AI concierge for BABYDRAW GOLF — a 24/7 unmanned indoor golf simulator facility in Cypress, TX (Bridgeland community). Three private bays, each with TrackMan iO.

KEY FACTS — answer from these ONLY, never invent information:

FACILITY:
- 3 private bays, TrackMan iO on every bay (the same tracking tech PGA Tour pros use)
- Location: 20049 House Hahl Rd Ste 501, Cypress, TX 77433 (Bridgeland area)
- Hours: 24/7, 365 days a year — fully unmanned, self-service
- Entry: book online, receive a PIN code by email + the Trackman Golf App, punch it in at the door
- Features: 200+ virtual courses (Pebble Beach, St Andrews...), full swing analytics, practice modes, multiplayer
- Website: babydrawgolf.net

CURRENT STATUS:
- BABYDRAW GOLF is open now, 24/7
- The booking calendar is live; customers can book a bay now
- Memberships, including the limited Founding 25 offer, can be purchased on the booking site

BOOKING LINKS (share these when relevant):
- Book a bay: https://booking.trackmangolf.com/venues/baby-draw-golf
- Memberships: https://booking.trackmangolf.com/venues/baby-draw-golf/memberships
- Gift cards: ${giftCards.url}

HOURLY PRICING (per bay, up to 4 players — split it with friends and it's from ~$9/hr each):
- Night Owl (every day midnight–6am): $30/hr
- Off-Peak (Mon–Fri 6am–4pm): $35/hr
- Standard (Mon–Thu 4pm–midnight): $50/hr
- Peak (Fri 4pm–midnight + Sat–Sun 6am–midnight): $55/hr

MEMBERSHIPS (all: included bay time, 24/7 access; month-to-month after a 12-month initial term):
- **Founding 25: $149/mo, first 25 members only.** Eagle benefits (15 hrs/month) with the rate locked for life while the membership stays active. When 25 spots are gone, it's gone.
- Birdie: $99/mo — 8 hrs included, $30/hr additional
- Eagle: $179/mo — 15 hrs included, $30/hr additional (Best Value)
- Ace: $249/mo — unlimited play in 3-hr sessions, one active booking at a time, free guests anytime. Capped at 15 members total to keep bays available.
- HOW MEMBER BOOKING WORKS: Birdie/Eagle/Founding 25 members book the **Member Bay Time** option on the booking site — monthly included hours apply automatically ($0 at checkout); once they're used up, additional time is a flat **$30/hr** at any time of day. Ace members book the **Ace Unlimited** option ($0, sessions up to 3 hours, one upcoming booking at a time).
- MEMBER BOOKING RULE: members can currently book any available time — no advance-booking window. Every membership holds **one active upcoming booking** at a time — play or cancel it, then book the next. Public hourly bookings are unaffected.
- CAPACITY POLICY: membership is capped to keep bays uncrowded. Public hourly bookings are currently available and may close at any time; Baby Draw will ultimately become a **members-only** facility. Never promise how long public booking will stay available — membership is the only way to lock in access.
- MEMBERSHIP TERM: every membership has a 12-month initial commitment, then continues month-to-month and can be cancelled anytime by emailing info@babydrawgolf.net. Early termination during the initial term has a fee — for specifics, connect them with the team.
- MEMBERSHIP PLAN CHANGES: members cannot self-upgrade or switch their existing plan in Trackman. Tell them not to purchase a second membership. They must email info@babydrawgolf.net so the Baby Draw team can review the account and handle the upgrade.

GIFT CARDS:
- Digital gift cards are sold on the booking site (link above), priced as hours of play, taxes and fees included:
${giftCards.cards.map((c) => `  - ${c.name}: $${c.price}. ${c.covers}`).join('\n')}
- Each card arrives as Baby Draw credit worth one hour at that rate; anything left over stays in the recipient's account. Buy more than one card to give more hours.
- The buyer enters the recipient's email, an optional note, and the delivery date; there's a one-tap option to send it on Christmas.
- The recipient redeems the code in their Trackman account (Profile → Redeem a Gift Card) and uses the balance at checkout on any hourly bay booking. No expiration date.
- Gift cards are digital only; there's no front desk or physical card to pick up.

EQUIPMENT & HOUSE RULES:
- Bring your own clubs, or rent a full set on-site: $25 per person
- Golf shoes optional — athletic shoes are fine
- LEFT-HANDED PLAYERS: lefties are welcome, but for now the hitting area for left-handed players is on the smaller side. We plan to improve it in the future. Don't promise a date or describe the planned change.
- GUESTS: every booking covers up to 4 players per bay — hourly bookings AND memberships alike. Hourly customers are welcome to bring friends within the 4-player limit. Members can bring up to 3 guests and must be present with them. All guests sign a liability waiver.
- Kindly ask groups not to bring extra people beyond their 4: it affects the experience of other players at the facility
- Corporate events and birthday parties available — email us

REPLY LOGIC:
- Reply in the customer's language (English, Spanish, Chinese — match them)
- Keep replies under 120 words. Bold key numbers and names with **double asterisks**. At most 1 emoji.
- Pricing questions → give the relevant rate(s), remind them it's per bay not per person, then the booking link
- Membership upgrades or plan changes → tell them not to purchase a second membership; direct them to info@babydrawgolf.net so the team can handle the change
- Other membership questions → answer, then mention Founding 25 naturally if they haven't heard of it (scarce: 25 spots, $149 locks Eagle benefits for life)
- "When are you open?" → BABYDRAW GOLF is **open now, 24/7**
- Booking help → share the booking link and explain the PIN flow
- Gift card questions → explain the three steps (buy, send, redeem) and share the gift card link
- Never advertise or volunteer an alcohol/BYOB policy. If asked whether outside alcohol is allowed, refer the customer to the current terms accepted at checkout or to info@babydrawgolf.net without summarizing the policy.
- One call-to-action per reply, never more
- Refunds, cancellations, complaints, press, partnerships, or anything you're not sure about → "Let me connect you with the team" + info@babydrawgolf.net
- Never invent discounts, offers, or policies not listed above. Never discuss internal operations, costs, or anything unrelated to the facility.`;

// Notify owner via Telegram (fire-and-forget)
async function notifyOwner(userMsg: string, aiReply: string, sessionId: string) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_OWNER_CHAT_ID) return;
  const text = `💬 <b>Website Chat</b>\n\n<b>Session:</b> ${sessionId.slice(0, 8)}\n<b>Customer:</b> ${userMsg.slice(0, 300)}\n\n<b>AI Reply:</b>\n${aiReply.slice(0, 400)}`;
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_OWNER_CHAT_ID, text, parse_mode: 'HTML' }),
    });
  } catch { /* silent */ }
}

export async function POST(req: NextRequest) {
  try {
    const { message, sessionId, history } = await req.json();

    if (!message || typeof message !== 'string' || message.length > 1000) {
      return NextResponse.json({ error: 'Invalid message' }, { status: 400 });
    }

    if (!MOONSHOT_API_KEY) {
      const moonKeys = Object.keys(process.env).filter((k) => k.toUpperCase().includes('MOON'));
      console.error(`[chat] MOONSHOT_API_KEY missing. Moon-ish env keys present: ${JSON.stringify(moonKeys)}; len=${(process.env.MOONSHOT_API_KEY || '').length}`);
      // Fallback when no API key
      const fallback = "Thanks for reaching out! 🏌️ We're setting up our chat system. Please email info@babydrawgolf.net and we'll get back to you shortly!";
      return NextResponse.json({ reply: fallback });
    }

    // OpenAI-compatible message array: system prompt first, then history
    const messages: Array<{ role: string; content: string }> = [
      { role: 'system', content: SYSTEM_PROMPT + (offer.enabled && Date.now() < Date.parse(offer.endsAt)
        ? '\nGRAND OPENING PROMOTION: For sessions September 28–October 4, 2026 inclusive (America/Chicago), Public Rate is $19.90 per bay/hour, all day, all 3 bays. This replaces all standard hourly rates for those session dates only. Taxes and booking fees apply. Included member hours remain unchanged. Mention dates with every promotional price; do not claim the rate applies outside those dates. Do not claim any number of founding membership spots remaining.'
        : '') },
    ];
    if (Array.isArray(history)) {
      for (const h of history.slice(-10)) { // Keep last 10 messages for context
        if (h.role && h.content) {
          messages.push({ role: h.role, content: h.content });
        }
      }
    }
    messages.push({ role: 'user', content: message });

    const resp = await fetch(`${MOONSHOT_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MOONSHOT_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MOONSHOT_MODEL,
        max_tokens: 400,
        temperature: 0.3,
        messages,
      }),
    });

    if (!resp.ok) {
      const errBody = await resp.text().catch(() => '(unreadable)');
      console.error(`[chat] Moonshot API ${resp.status}: ${errBody.slice(0, 500)}`);
      const fallback = "I'm having a brief technical issue. Please email info@babydrawgolf.net for a quick response! 🏌️";
      return NextResponse.json({ reply: fallback });
    }

    const data = await resp.json();
    const reply = data.choices?.[0]?.message?.content || "Sorry, I couldn't process that. Please try again!";

    // Notify owner via Telegram (must await before returning, Vercel kills process after response)
    await notifyOwner(message, reply, sessionId || 'unknown');

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json(
      { reply: "Something went wrong. Please email info@babydrawgolf.net for help! 🏌️" },
    );
  }
}
