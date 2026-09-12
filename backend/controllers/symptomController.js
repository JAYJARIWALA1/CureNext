const { SYMPTOMS, CONDITIONS } = require('../data/symptomData');

// GET /api/symptoms
// Returns the full list of selectable symptoms for the frontend form.
const getAllSymptoms = (req, res) => {
  res.json({ symptoms: SYMPTOMS });
};

// POST /api/symptoms/check
// Body: { symptoms: ["fever", "cough", ...] }
//
// Scores every known condition using an F1-style combination of:
//   - coverage:  how much of THIS CONDITION's defining symptoms the
//                user actually reported (recall)
//   - precision: how much of what the USER reported is explained by
//                this condition
// A single one-sided ratio (just "matched / condition's symptom
// count") unfairly favors conditions with very short symptom lists —
// e.g. a condition with only 2 defining symptoms would hit 50%
// confidence from a single match, while an 8-symptom condition needs
// 4 matches to reach the same score even though both are equally
// weak evidence. Combining precision and coverage fixes that.
//
// A minimum-evidence threshold (at least 2 matched symptoms, unless
// the condition itself is only defined by 1-2 symptoms) also prevents
// a single vague/common symptom — e.g. "dizziness" alone — from
// surfacing a Severe-urgency condition and triggering the emergency
// flow off weak evidence.
const MIN_MATCHES_REQUIRED = 2;

const checkSymptoms = (req, res) => {
  const { symptoms } = req.body;

  if (!Array.isArray(symptoms) || symptoms.length === 0) {
    return res.status(400).json({ message: 'Please provide at least one symptom.' });
  }

  const userSymptoms = new Set(symptoms.map((s) => s.toLowerCase().trim()));

  const scored = CONDITIONS.map((cond) => {
    const matched = cond.symptoms.filter((s) => userSymptoms.has(s));
    const matchCount = matched.length;

    const coverage = matchCount / cond.symptoms.length;      // recall
    const precision = matchCount / userSymptoms.size;         // precision
    const f1 = coverage + precision > 0
      ? (2 * coverage * precision) / (coverage + precision)
      : 0;

    return {
      condition: cond.condition,
      specialty: cond.specialty,
      urgency: cond.urgency,
      matchedSymptoms: matched,
      matchCount,
      conditionSymptomCount: cond.symptoms.length,
      confidence: Math.round(f1 * 100),
    };
  })
    // Require real evidence: at least 2 matched symptoms, OR — for
    // conditions defined by only 1-2 symptoms total (e.g. Dental
    // Issue) — at least 1 match, since that's already most of the
    // condition's defining symptom set.
    .filter((c) => c.matchCount >= MIN_MATCHES_REQUIRED || (c.conditionSymptomCount <= 2 && c.matchCount >= 1))
    .sort((a, b) => b.confidence - a.confidence || b.matchCount - a.matchCount);

  if (scored.length === 0) {
    return res.json({
      results: [],
      message: 'No strong match found from these symptoms alone. Please add more symptoms, or consult a General Physician for further evaluation.',
    });
  }

  // Top 3 possible conditions, plus a simple overall urgency flag
  // (severe if ANY top match is severe). Because weak single-symptom
  // matches are already filtered out above, a Severe result here is
  // always backed by real corroborating evidence.
  const topMatches = scored.slice(0, 3);
  const overallUrgency = topMatches.some((m) => m.urgency === 'Severe')
    ? 'Severe'
    : topMatches.some((m) => m.urgency === 'Moderate')
    ? 'Moderate'
    : 'Mild';

  res.json({
    results: topMatches,
    overallUrgency,
    disclaimer:
      'This tool provides general guidance only and is not a medical diagnosis. Please consult a qualified doctor for accurate diagnosis and treatment.',
  });
};

module.exports = { getAllSymptoms, checkSymptoms };
