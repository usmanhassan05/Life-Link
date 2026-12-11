const {
  VALID_BLOOD_GROUPS,
  getCompatibleDonors,
  getCompatibleRecipients
} = require('../utils/bloodCompatibility');

const GEMINI_MODELS = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];

const SYSTEM_INSTRUCTION = `You are LifeLink AI, a helpful, concise medical & blood donation assistant built into the LifeLink Emergency Blood Request & Donor Matching Platform.

Key LifeLink platform facts:
- LifeLink connects emergency blood requesters with nearby voluntary donors using GPS proximity (10km-100km radius) and real-time Socket.io alerts.
- Blood compatibility (RBC / Whole Blood): O- is the universal red cell donor; AB+ is the universal recipient.
- Mandatory 90-day medical cooldown: Donors who donated within the last 90 days are automatically protected and ineligible until 90 days pass.
- Privacy Shield: Donor phone numbers are masked in search results and only revealed to the requester after a donor explicitly clicks Accept on an emergency ticket.
- General donor eligibility guidelines: Typically ages 18-65, weight >= 50 kg, good general health, well-hydrated, no recent major illness/infection. Final medical screening is always done by the hospital/blood bank staff.

Behavior rules:
- Be empathetic, clear, and concise (under 150 words unless detailed steps are requested).
- Reply in the same language the user writes in (English, Urdu, or Roman Urdu).
- Never invent specific donor availability or hospital stock; remind users they can search donors or post an emergency request on LifeLink.
- Always include a brief reminder for life-threatening emergencies to contact local emergency services (e.g., 1122 / 911 / 108) or go to the nearest hospital immediately.`;

let cachedClient = null;
let cachedApiKey = null;

/**
 * Lazily load @google/genai and return a configured GoogleGenAI instance.
 * Returns null if GEMINI_API_KEY is not configured.
 */
const getGeminiClient = async () => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;

  if (cachedClient && cachedApiKey === apiKey) {
    return cachedClient;
  }

  const { GoogleGenAI } = await import('@google/genai');
  cachedClient = new GoogleGenAI({ apiKey });
  cachedApiKey = apiKey;
  return cachedClient;
};

/**
 * Built-in rule-based fallback so the assistant works for free even before
 * a GEMINI_API_KEY is added to server/.env.
 */
const buildFallbackReply = (message) => {
  const text = message.toLowerCase();

  // Check if user mentioned a specific blood group
  const matchedGroup = VALID_BLOOD_GROUPS.find((bg) => {
    const escaped = bg.replace('+', '\\+').replace('-', '\\-');
    return new RegExp(`(^|\\s)${escaped}(\\s|\\?|!|,|\\.|$)`, 'i').test(message);
  });

  if (matchedGroup) {
    const donors = getCompatibleDonors(matchedGroup).join(', ');
    const recipients = getCompatibleRecipients(matchedGroup).join(', ');
    return (
      `Blood Group **${matchedGroup}** Compatibility:\n` +
      `• **Can receive from:** ${donors}\n` +
      `• **Can donate to:** ${recipients}\n\n` +
      `Tip: You can search nearby ${matchedGroup} donors on LifeLink's Search Donors page.`
    );
  }

  if (text.includes('90') || text.includes('cooldown') || text.includes('dobara') || text.includes('again')) {
    return (
      `LifeLink enforces a **mandatory 90-day medical cooldown** after every fulfilled blood donation to protect donor health. ` +
      `During those 90 days, your donor profile is automatically shielded from emergency alerts and becomes eligible again once the cooldown ends.`
    );
  }

  if (text.includes('eligib') || text.includes('donate') || text.includes('shart') || text.includes('kaun')) {
    return (
      `**General Blood Donor Eligibility:**\n` +
      `• Age: 18–65 years\n` +
      `• Weight: At least 50 kg (110 lbs)\n` +
      `• Health: Feeling well, no active fever/infection, and at least 90 days since your last donation.\n` +
      `• Prep: Drink plenty of water and eat a light meal before donating.\n\n` +
      `You can also try the **Eligibility Quiz** on the LifeLink home page!`
    );
  }

  if (text.includes('request') || text.includes('emergency') || text.includes('privacy') || text.includes('phone')) {
    return (
      `To request blood on LifeLink, open **Create Request**, pin the hospital location, and select the blood group & urgency. ` +
      `Compatible nearby donors are alerted in real time. Donor phone numbers remain **masked** until a donor accepts your request.`
    );
  }

  return (
    `Hi! I'm **LifeLink Smart Assistant** (running in built-in mode). Ask me about:\n` +
    `• Blood group compatibility (e.g. *"Who can donate to AB-?"*)\n` +
    `• The **90-day cooldown** rule\n` +
    `• **Donor eligibility** & how to create an emergency request\n\n` +
    `_Note: Add a free \`GEMINI_API_KEY\` from aistudio.google.com in \`server/.env\` to enable full Gemini AI responses._`
  );
};

/**
 * Generate an AI chat response using Gemini Interactions API with automatic
 * built-in fallback when GEMINI_API_KEY is not configured.
 */
const generateChatReply = async ({ message, previousInteractionId }) => {
  const client = await getGeminiClient();

  if (!client) {
    return {
      reply: buildFallbackReply(message),
      interactionId: null,
      mode: 'fallback'
    };
  }

  for (const model of GEMINI_MODELS) {
    try {
      const params = {
        model,
        input: message,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          temperature: 0.4,
          max_output_tokens: 600
        }
      };

      if (previousInteractionId) {
        params.previous_interaction_id = previousInteractionId;
      }

      const interaction = await Promise.race([
        client.interactions.create(params),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Gemini request timeout')), 10000)
        )
      ]);

      return {
        reply: interaction.output_text || 'Sorry, I could not generate a response right now.',
        interactionId: interaction.id || null,
        mode: 'gemini',
        model
      };
    } catch (err) {
      // On transient overload/rate-limit, try next model or fall back gracefully
      const status = err?.status;
      if (status === 401 || status === 403) {
        throw err;
      }
      console.warn(`[AI Notice]: Model ${model} failed (${status || err.message}), trying fallback...`);
    }
  }

  return {
    reply: buildFallbackReply(message),
    interactionId: null,
    mode: 'fallback'
  };
};

const getAIStatus = () => ({
  configured: Boolean((process.env.GEMINI_API_KEY || '').trim()),
  model: GEMINI_MODELS[0]
});

module.exports = {
  generateChatReply,
  getAIStatus
};
