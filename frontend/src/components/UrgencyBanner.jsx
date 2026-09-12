import React from 'react';

const urgencyConfig = {
  Severe: {
    className: 'alert-severe',
    title: 'Seek medical attention promptly',
    body: 'Your reported symptoms match a pattern that can be serious. We recommend booking the earliest available slot, or visiting an emergency room if symptoms worsen.',
  },
  Moderate: {
    className: 'alert-moderate',
    title: 'Book an appointment within 2-3 days',
    body: 'Your symptoms suggest something worth getting checked soon, though it does not appear to be an emergency.',
  },
  Mild: {
    className: 'alert-mild',
    title: 'Low urgency',
    body: 'Your symptoms appear mild. You can book a routine appointment at your convenience, or monitor for a couple of days.',
  },
};

const translatedUrgency = {
  'hi-IN': {
    Severe: { title: 'तुरंत चिकित्सा सहायता लें', body: 'आपके बताए लक्षणों की तुरंत डॉक्टर से जांच होनी चाहिए।' },
    Moderate: { title: '2-3 दिनों में अपॉइंटमेंट लें', body: 'इन लक्षणों के लिए जल्द ही डॉक्टर से बात करना उचित है।' },
    Mild: { title: 'कम गंभीरता', body: 'लक्षणों पर नजर रखें और जरूरत होने पर डॉक्टर से सलाह लें।' },
  },
  'gu-IN': {
    Severe: { title: 'તાત્કાલિક તબીબી મદદ લો', body: 'તમારા જણાવેલા લક્ષણો માટે તરત ડૉક્ટરની તપાસ જરૂરી છે.' },
    Moderate: { title: '2-3 દિવસમાં અપોઇન્ટમેન્ટ લો', body: 'આ લક્ષણો માટે ટૂંક સમયમાં ડૉક્ટર સાથે વાત કરવી યોગ્ય છે.' },
    Mild: { title: 'ઓછી ગંભીરતા', body: 'લક્ષણો પર નજર રાખો અને જરૂર પડે ત્યારે ડૉક્ટરની સલાહ લો.' },
  },
};

const UrgencyBanner = ({ urgency, language = 'en-IN' }) => {
  const message = translatedUrgency[language]?.[urgency] || urgencyConfig[urgency] || urgencyConfig.Mild;

  return (
    <div className={`alert ${message.className}`}>
      <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 15.5 }}>{message.title}</div>
      <div style={{ fontSize: 14.5 }}>{message.body}</div>
    </div>
  );
};

export default UrgencyBanner;
