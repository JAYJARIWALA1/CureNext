const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

const EMERGENCY_PATTERNS = [
  /chest pain|pressure in (my|the) chest/i,
  /shortness of breath|can't breathe|cannot breathe|difficulty breathing/i,
  /stroke|face droop|slurred speech|one[- ]sided weakness/i,
  /unconscious|passed out|not responsive/i,
  /severe bleeding|bleeding heavily|vomiting blood/i,
  /suicid|kill myself|self[- ]harm/i,
];

const isEmergencyText = (text) => EMERGENCY_PATTERNS.some((pattern) => pattern.test(text));

const fallbackReply = (message, emergency) => {
  if (emergency) {
    return 'The symptoms you described may be an emergency. Call your local emergency number now or go to the nearest emergency department. Do not drive yourself if you feel faint, confused, or unsafe. This assistant cannot assess or treat emergencies.';
  }

  const lower = message.toLowerCase();
  if (/fever|cough|cold|sore throat/.test(lower)) {
    return 'For common respiratory symptoms, rest, drink fluids, and monitor how you feel. Consider contacting a qualified clinician if symptoms are worsening, persistent, or concerning. A clinician can decide what evaluation or treatment is appropriate.';
  }
  if (/pain|headache|stomach|back/.test(lower)) {
    return 'Pain can have many causes and cannot be evaluated reliably in chat. Note when it started, what makes it better or worse, and any accompanying symptoms, then arrange professional medical advice. Seek urgent care if it becomes severe or rapidly worsens.';
  }
  return 'I can share general health information, but I cannot diagnose conditions or prescribe medicines. Please describe your symptoms, how long they have been present, and any relevant context. For personal advice, contact a qualified healthcare professional.';
};

const askGemini = async (message, emergency) => {
  if (!process.env.GEMINI_API_KEY) return null;

  const systemInstruction = `You are CareCompass Health Assistant. Give concise, calm, general health information only. Never diagnose, claim certainty, prescribe medication, or provide dosage instructions. Encourage a qualified clinician for personal advice. If the user describes an emergency, clearly tell them to call local emergency services or go to an emergency department immediately. ${emergency ? 'This message has been flagged as potentially emergent; lead with urgent-care guidance.' : ''}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: message }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 450 },
    }),
  });
  if (!response.ok) throw new Error(`Gemini request failed (${response.status})`);
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.map((part) => part.text).join(' ').trim() || null;
};

const askAssistant = async (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!message) return res.status(400).json({ message: 'Please enter a health question.' });
  if (message.length > 2000) return res.status(400).json({ message: 'Please keep your question under 2,000 characters.' });

  const emergency = isEmergencyText(message);
  let reply;
  let source = 'fallback';
  try {
    reply = await askGemini(message, emergency);
    if (reply) source = 'gemini';
  } catch (err) {
    console.warn('[assistant] Gemini unavailable, using local fallback:', err.message);
  }
  reply = reply || fallbackReply(message, emergency);
  res.json({ reply, emergency, source, disclaimer: 'General information only. This is not a diagnosis or a substitute for professional medical care.' });
};

module.exports = { askAssistant };
