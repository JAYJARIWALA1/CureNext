import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api.js';
import UrgencyBanner from '../components/UrgencyBanner.jsx';
import EmergencyActions from '../components/EmergencyActions.jsx';

const formatLabel = (value) => value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const commonLabels = ['headache', 'fever', 'cough', 'sore throat', 'stomach pain', 'dizziness', 'fatigue', 'nausea', 'skin rash', 'itching', 'sneezing', 'hives', 'hyperpigmentation', 'back pain', 'chest pain'];
const analysisCopy = {
  'en-IN': { mild: 'Your result does not suggest an immediate emergency, but keep monitoring how you feel.', moderate: 'Your symptoms may benefit from a timely conversation with a healthcare professional.', severe: 'Your result includes warning signs that should be reviewed urgently by a healthcare professional.' },
  'hi-IN': { mild: 'आपके परिणाम में तत्काल आपातकाल के संकेत नहीं हैं, फिर भी अपने स्वास्थ्य पर ध्यान रखें।', moderate: 'इन लक्षणों के लिए जल्द ही डॉक्टर से बात करना उचित है।', severe: 'आपके परिणाम में चेतावनी संकेत हैं, इसलिए तुरंत डॉक्टर से सलाह लें।' },
  'gu-IN': { mild: 'તમારા પરિણામમાં તાત્કાલિક કટોકટીના સંકેત નથી, છતાં તમારા સ્વાસ્થ્ય પર ધ્યાન રાખો.', moderate: 'આ લક્ષણો માટે ટૂંક સમયમાં ડૉક્ટર સાથે વાત કરવી યોગ્ય છે.', severe: 'તમારા પરિણામમાં ચેતવણીના સંકેતો છે, તેથી તાત્કાલિક ડૉક્ટરની સલાહ લો.' },
};

const cleanText = (text) => text.toLowerCase().replace(/[_-]/g, ' ').replace(/[^\p{L}\p{N}\s]/gu, ' ');
const voiceAliases = {
  headache: ['सिरदर्द', 'सिर दर्द', 'માથાનો દુખાવો', 'mathano dukhavo', 'শিরঃপীড়া', 'தலைவலி', 'తలనొప్పి', 'ತಲೆನೋವು', 'தலை வலி', 'head pain', 'sir dard'],
  fever: ['बुखार', 'તાવ', 'জ্বর', 'காய்ச்சல்', 'జ్వరం', 'ಜ್ವರ', 'bukhar', 'taav'],
  cough: ['खांसी', 'ઉધરસ', 'কাশি', 'இருமல்', 'దగ్గు', 'ಕೆಮ್ಮು', 'khansi', 'khaansi'],
  sore_throat: ['गले में खराश', 'ગળામાં દુખાવો', 'গলা ব্যথা', 'தொண்டை வலி', 'గొంతు నొప్పి', 'ಗಂಟಲು ನೋವು', 'gale mein dard'],
  stomach_pain: ['पेट दर्द', 'પેટમાં દુખાવો', 'পেটে ব্যথা', 'வயிற்று வலி', 'కడుపు నొప్పి', 'ಹೊಟ್ಟೆ ನೋವು', 'pet dard'],
  dizziness: ['चक्कर', 'ચક્કર', 'মাথা ঘোরা', 'தலைச்சுற்றல்', 'తల తిరగడం', 'ತಲೆ ಸುತ್ತು', 'chakkar'],
  fatigue: ['थकान', 'થાક', 'ক্লান্তি', 'சோர்வு', 'అలసట', 'ಆಯಾಸ', 'thakaan'],
  nausea: ['मतली', 'ઉબકા', 'বমি বমি ভাব', 'குமட்டல்', 'వికారం', 'ವಾಕರಿಕೆ', 'ulti jaisa'],
  back_pain: ['कमर दर्द', 'पीठ दर्द', 'કમરનો દુખાવો', 'পিঠে ব্যথা', 'முதுகுவலி', 'వెన్నునొప్పి', 'ಬೆನ್ನು ನೋವು', 'kamar dard'],
  chest_pain: ['सीने में दर्द', 'છાતીમાં દુખાવો', 'বুকে ব্যথা', 'நெஞ்சு வலி', 'ఛాతీ నొప్పి', 'ಎದೆ ನೋವು', 'seene mein dard'],
};

const voiceExtraAliases = {
  sneezing: ['sneeze', 'sneezing', 'chheenk'],
  watery_eyes: ['watery eyes', 'eyes watering', 'aankhon se paani'],
  hives: ['hives', 'urticaria', 'allergy bumps'],
  skin_peeling: ['skin peeling', 'peeling skin'],
  scaly_skin: ['scaly skin', 'rough scaly skin', 'khurduri skin'],
};
const conditionAliases = {
  'skin allergy': ['skin_rash', 'itching', 'red_spots'],
  dermatitis: ['skin_rash', 'itching', 'dry_skin'],
  eczema: ['dry_skin', 'itching', 'skin_rash'],
  hives: ['hives', 'itching', 'skin_rash'],
  urticaria: ['hives', 'itching', 'skin_rash'],
  'seasonal allergy': ['sneezing', 'watery_eyes', 'runny_nose'],
  allergy: ['sneezing', 'itching', 'skin_rash'],
  'fungal infection': ['itching', 'skin_rash', 'scaly_skin'],
  hyperpigmentation: ['hyperpigmentation', 'dry_skin', 'skin_rash'],
  melasma: ['hyperpigmentation', 'dry_skin', 'skin_rash'],
  migraine: ['headache', 'dizziness', 'blurred_vision'],
  'common cold': ['cough', 'sore_throat', 'runny_nose'],
  flu: ['fever', 'body_ache', 'chills', 'fatigue'],
  influenza: ['fever', 'body_ache', 'chills', 'fatigue'],
  asthma: ['shortness_of_breath', 'wheezing', 'cough'],
  bronchitis: ['cough', 'chest_pain', 'fatigue'],
  pneumonia: ['cough', 'shortness_of_breath', 'fever'],
  'food poisoning': ['vomiting', 'diarrhea', 'stomach_pain', 'nausea'],
  'acid reflux': ['heartburn', 'bloating', 'stomach_pain'],
  gerd: ['heartburn', 'bloating', 'stomach_pain'],
  diabetes: ['frequent_urination', 'excessive_thirst', 'fatigue'],
};

const SymptomChecker = () => {
  const [allSymptoms, setAllSymptoms] = useState([]);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState('');
  const [symptomText, setSymptomText] = useState('');
  const [showAllSymptoms, setShowAllSymptoms] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [pendingVoiceText, setPendingVoiceText] = useState('');
  const recognitionRef = useRef(null);
  const [details, setDetails] = useState({ onset: '', severity: 0, notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  useEffect(() => () => recognitionRef.current?.stop(), []);
  useEffect(() => {
    api.getSymptoms().then((data) => setAllSymptoms(data.symptoms || [])).catch(() => setError('Could not load symptom list. Is the backend running?'));
  }, []);

  useEffect(() => {
    if (!pendingVoiceText || !allSymptoms.length) return;
    const matched = matchTextToSymptoms(pendingVoiceText);
    if (matched.length) {
      const symptoms = [...new Set(matched)];
      setSelected(symptoms);
      analyzeSymptoms(symptoms);
    }
    setPendingVoiceText('');
  }, [allSymptoms, pendingVoiceText]);


  const toggleSymptom = (symptom) => setSelected((current) => current.includes(symptom) ? current.filter((item) => item !== symptom) : [...current, symptom]);
  const removeSymptom = (symptom) => setSelected((current) => current.filter((item) => item !== symptom));
  const matchTextToSymptoms = (text) => {
    const normalized = cleanText(text);
    const compactText = normalized.replace(/\s/g, '');
    const conditionMatches = Object.entries(conditionAliases)
      .filter(([phrase]) => normalized.includes(phrase))
      .flatMap(([, symptoms]) => symptoms);
    const directMatches = allSymptoms.filter((symptom) => {
      const label = cleanText(formatLabel(symptom));
      const aliases = [...(voiceAliases[symptom.toLowerCase()] || []), ...(voiceExtraAliases[symptom.toLowerCase()] || [])];
      return [label, cleanText(symptom), ...aliases.map(cleanText)].some((word) => normalized.includes(word) || compactText.includes(word.replace(/\s/g, '')));
    });
    return [...new Set([...directMatches, ...conditionMatches])];
  };

  const analyzeSymptoms = async (symptoms) => {
    if (!symptoms.length) return;
    setError('');
    setLoading(true);
    setResult(null);
    try {
      setResult(await api.checkSymptoms(symptoms));
    } catch (err) {
      setError(err.message || 'We could not analyze those symptoms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Voice input is not supported in this browser. You can continue by typing your symptoms.');
      return;
    }
    if (isListening) { recognitionRef.current?.stop(); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = voiceLanguage;
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onstart = () => { setVoiceError(''); setResult(null); setIsListening(true); };
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((item) => item[0].transcript).join(' ').trim();
      if (!transcript) { setVoiceError('No speech was detected. Please try again.'); return; }
      setSymptomText(transcript);
      setSearch('');
      const matched = matchTextToSymptoms(transcript);
      if (matched.length) {
        setVoiceError('');
        const symptoms = [...new Set(matched)];
        setSelected(symptoms);
        analyzeSymptoms(symptoms);
        setPendingVoiceText('');
      } else {
        setVoiceError('I could not match that speech to a symptom. Please mention symptoms like fever, cough, itching, rash, or headache.');
        setPendingVoiceText(transcript);
      }
    };
    recognition.onerror = (event) => {
      const messages = { 'not-allowed': 'Microphone permission was denied. Allow microphone access or type your symptoms instead.', 'audio-capture': 'No microphone was found. Check your device settings and try again.', 'no-speech': 'No speech was detected. Please try again.' };
      setVoiceError(messages[event.error] || 'Voice input could not start. Please try again.');
      setIsListening(false);
    };
    recognition.onend = () => { setIsListening(false); recognitionRef.current = null; };
    recognitionRef.current = recognition;
    try { recognition.start(); } catch { setIsListening(false); setVoiceError('Voice input could not start. Please try again.'); }
  };

  const commonSymptoms = useMemo(() => commonLabels.map((label) => allSymptoms.find((symptom) => formatLabel(symptom).toLowerCase() === label)).filter(Boolean), [allSymptoms]);
  const filteredSymptoms = allSymptoms.filter((symptom) => formatLabel(symptom).toLowerCase().includes(search.toLowerCase()));
  const visibleSymptoms = search ? filteredSymptoms : commonSymptoms;

  const handleCheck = async () => {
    const symptomsForCheck = [...new Set([...selected, ...matchTextToSymptoms(symptomText)])];
    if (!symptomsForCheck.length) return;
    setSelected(symptomsForCheck);
    analyzeSymptoms(symptomsForCheck);
  };

  const goBookWithContext = (specialty, condition, urgency) => navigate('/doctors', { state: { specialty, condition, urgency, symptoms: selected } });
  const copy = analysisCopy[voiceLanguage] || analysisCopy['en-IN'];
  const urgencyDescription = result?.overallUrgency === 'Severe' ? copy.severe : result?.overallUrgency === 'Moderate' ? copy.moderate : copy.mild;

  return (
    <main className="page cc-checker">
      <div className="container checker-container">
        <header className="checker-header"><div><span className="section-eyebrow">SMART SYMPTOM CHECKER</span><h1>Let's understand<br /><span>how you're feeling.</span></h1><p>Tell us what you are experiencing. We will use your symptoms to provide general, explainable guidance.</p></div><div className="checker-progress compact-progress" aria-label="Symptom checker progress"><span className="progress-active">01 Symptoms</span><i /><span>02 Details</span><i /><span>03 Assessment</span></div></header>
        {error && <div className="alert alert-severe cc-alert" role="alert">{error}</div>}

        <div className="checker-layout">
          <section className="checker-main" aria-label="Symptom input workflow">
            <div className="checker-card input-card"><div className="checker-card-top"><div><span className="card-step">01 / SYMPTOMS</span><h2>What are you feeling?</h2><p>Start in your own words, then refine with common symptoms.</p></div><span className="selected-counter">{selected.length}<small>selected</small></span></div>
              <div className="symptom-composer"><textarea value={symptomText} onChange={(event) => setSymptomText(event.target.value)} placeholder="Describe your symptoms in your own words..." aria-label="Describe your symptoms" rows="4" /><div className="composer-tools"><div className="voice-controls"><button type="button" className={`voice-cta ${isListening ? 'listening' : ''}`} onClick={handleVoiceInput} aria-label={isListening ? 'Stop voice input' : 'Describe by voice'}><span>{isListening ? '■' : '●'}</span>{isListening ? 'Listening...' : 'Describe by voice'}</button><select value={voiceLanguage} onChange={(event) => setVoiceLanguage(event.target.value)} aria-label="Voice language"><option value="en-IN">English</option><option value="hi-IN">Hindi</option><option value="gu-IN">Gujarati</option><option value="mr-IN">Marathi</option><option value="bn-IN">Bengali</option><option value="ta-IN">Tamil</option><option value="te-IN">Telugu</option><option value="kn-IN">Kannada</option><option value="ml-IN">Malayalam</option><option value="pa-IN">Punjabi</option><option value="ur-IN">Urdu</option></select></div><span className="composer-hint">General guidance only</span></div></div>
              {isListening && <div className="voice-status" aria-live="polite">Listening... speak your symptoms, then pause or press stop.</div>}{voiceError && <div className="field-error" role="alert">{voiceError}</div>}
              <div className="common-symptoms-heading"><div><span className="card-step">OR CHOOSE SYMPTOMS</span><h3>Common symptoms</h3></div><button type="button" className="text-button" onClick={() => setShowAllSymptoms(true)}>View all symptoms <span>→</span></button></div>
              <div className="symptom-search-wrap"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search symptoms" aria-label="Search symptoms" />{search && <button type="button" onClick={() => { setSearch(''); setSymptomText(''); }} aria-label="Clear symptom search">x</button>}</div>
              <div className="common-symptom-grid">{visibleSymptoms.map((symptom) => <button type="button" key={symptom} className={`symptom-choice ${selected.includes(symptom) ? 'active' : ''}`} onClick={() => toggleSymptom(symptom)}><span>{selected.includes(symptom) ? '✓' : '+'}</span>{formatLabel(symptom)}</button>)}</div>{!visibleSymptoms.length && <div className="checker-empty">No matching symptoms found. Try another word or view the full list.</div>}
              {selected.length > 0 && <div className="selected-symptoms"><span className="card-step">SELECTED SYMPTOMS</span><div>{selected.map((symptom) => <button type="button" key={symptom} className="selected-tag" onClick={() => removeSymptom(symptom)}>{formatLabel(symptom)} <span aria-hidden="true">x</span><span className="sr-only">Remove {formatLabel(symptom)}</span></button>)}</div></div>}
            </div>

            <div className="checker-card details-card"><div className="checker-card-top"><div><span className="card-step">02 / DETAILS</span><h2>Tell us a little more</h2><p>Optional details help you reflect before reviewing your guidance.</p></div><span className="optional-label">OPTIONAL</span></div><fieldset><legend>When did this start?</legend><div className="choice-row">{[['today', 'Today'], ['days', 'A few days'], ['week', 'A week+'], ['longer', 'Longer']].map(([value, label]) => <button type="button" key={value} className={details.onset === value ? 'selected' : ''} onClick={() => setDetails((current) => ({ ...current, onset: value }))}>{label}</button>)}</div></fieldset><fieldset><legend>How severe is it?</legend><div className="severity-row" role="radiogroup" aria-label="Symptom severity">{[1, 2, 3, 4, 5].map((level) => <button type="button" key={level} className={details.severity === level ? 'selected' : ''} onClick={() => setDetails((current) => ({ ...current, severity: level }))} aria-label={`Severity ${level} of 5`}>{level}</button>)}</div></fieldset><label className="details-label" htmlFor="additional-notes">Anything else you would like to add?</label><textarea id="additional-notes" value={details.notes} onChange={(event) => setDetails((current) => ({ ...current, notes: event.target.value }))} placeholder="Optional context, triggers, or questions..." rows="3" /><div className="analyze-row"><span>{selected.length ? `${selected.length} symptom${selected.length === 1 ? '' : 's'} ready` : 'Select at least one symptom to continue'}</span><button type="button" className="btn btn-primary analyze-button" onClick={handleCheck} disabled={(!selected.length && !symptomText.trim()) || loading}>{loading ? 'Analyzing...' : 'Analyze symptoms →'}</button></div></div>
          </section>

          <aside className="journey-card"><span className="card-step">YOUR CARE JOURNEY</span><h2>One step at a time.</h2><div className="journey-steps"><div className="journey-step complete"><span>✓</span><div><strong>Symptoms</strong><small>{selected.length ? `${selected.length} selected` : 'Describe how you feel'}</small></div></div><div className={`journey-step ${selected.length ? 'current' : ''}`}><span>02</span><div><strong>Details</strong><small>Optional context</small></div></div><div className={`journey-step ${result ? 'complete' : ''}`}><span>{result ? '✓' : '03'}</span><div><strong>Assessment</strong><small>{result ? 'Guidance is ready' : 'Review your next step'}</small></div></div></div><div className="journey-summary"><strong>Private by design</strong><p>Your symptoms stay within the CareCompass experience and are used only for this guidance request.</p></div></aside>
        </div>

        {result && <section className="checker-results" aria-live="polite"><div className="result-heading"><div><span className="section-eyebrow">03 / ASSESSMENT</span><h2>Your guidance</h2></div><span className="result-caption">Based on the symptoms you selected</span></div>{result.results?.length === 0 ? <div className="checker-no-match"><h3>No clear match found</h3><p>{result.message}</p><button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/assistant')}>Ask Health Assistant</button></div> : <><div className="guidance-summary"><div><span className="card-step">WHAT THIS MEANS</span><p>{urgencyDescription}</p></div><UrgencyBanner urgency={result.overallUrgency} /></div>{result.overallUrgency === 'Severe' && <EmergencyActions condition={result.results[0]?.condition} onFindDoctorsClick={() => goBookWithContext(result.results[0]?.specialty, result.results[0]?.condition, result.overallUrgency)} />}<div className="result-action-rail"><div><strong>Recommended next step</strong><span>Choose the care option that feels right for you.</span></div><div className="result-action-buttons"><button type="button" className="btn btn-primary btn-sm" onClick={() => goBookWithContext(result.results[0]?.specialty, result.results[0]?.condition, result.overallUrgency)}>Find a doctor</button><button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/assistant')}>Ask AI Assistant</button>{result.overallUrgency === 'Severe' && <button type="button" className="btn btn-danger btn-sm" onClick={() => navigate('/nearby-care')}>Emergency Help</button>}</div></div><div className="result-match-heading"><div><span className="card-step">EXPLAINABLE GUIDANCE</span><h3>Possible matches to discuss</h3></div><small>Not a diagnosis</small></div><div className="cc-result-grid">{result.results.map((item, index) => <article key={item.condition} className="cc-result-card"><div className="cc-result-card-top"><span className="cc-result-index">{String(index + 1).padStart(2, '0')}</span><span className={`badge badge-${item.urgency.toLowerCase()}`}>{item.urgency}</span></div><h3>{item.condition}</h3><div className="cc-result-specialty"><span>RECOMMENDED SPECIALIST</span><strong>{item.specialty}</strong></div><div className="cc-matched"><span>MATCHED SYMPTOMS</span><div>{item.matchedSymptoms.map((match) => <span key={match} className="cc-match-pill">{formatLabel(match)}</span>)}</div></div><button className="cc-btn cc-btn-primary cc-result-button" onClick={() => goBookWithContext(item.specialty, item.condition, item.urgency)}>Find a doctor <span>→</span></button></article>)}</div><p className="cc-disclaimer">{result.disclaimer}</p></>}</section>}
      </div>

      {showAllSymptoms && <div className="symptom-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAllSymptoms(false); }}><section className="symptom-modal" role="dialog" aria-modal="true" aria-labelledby="all-symptoms-title"><div className="modal-heading"><div><span className="card-step">FULL SYMPTOM LIST</span><h2 id="all-symptoms-title">Choose any symptoms</h2><p>Select as many as apply. You can remove them from the main card at any time.</p></div><button type="button" className="modal-close" onClick={() => setShowAllSymptoms(false)} aria-label="Close symptom list">x</button></div><div className="modal-search"><span>⌕</span><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search all symptoms" aria-label="Search all symptoms" /></div><div className="modal-symptom-list">{filteredSymptoms.map((symptom) => <button type="button" key={symptom} className={`symptom-choice ${selected.includes(symptom) ? 'active' : ''}`} onClick={() => toggleSymptom(symptom)}><span>{selected.includes(symptom) ? '✓' : '+'}</span>{formatLabel(symptom)}</button>)}</div><div className="modal-footer"><span>{selected.length} selected</span><button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAllSymptoms(false)}>Done</button></div></section></div>}
    </main>
  );
};

export default SymptomChecker;
