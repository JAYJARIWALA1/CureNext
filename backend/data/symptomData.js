// ---------------------------------------------------------------------
// Rule-based symptom -> condition -> specialist mapping.
//
// This is intentionally simple (no ML training pipeline) so it's fast
// to build, easy to explain in a viva, and easy to extend. Matching
// logic (in controllers/symptomController.js) scores each condition by
// how well the user's selected symptoms overlap with it, combining
// both "how much of the condition is explained" and "how much of what
// the user reported is explained by this condition" (an F1-style
// score) rather than a single one-sided ratio.
//
// IMPORTANT: This is for informational/educational purposes only and
// is NOT a medical diagnosis. Always display a disclaimer in the UI.
// ---------------------------------------------------------------------

const SYMPTOMS = [
  'fever', 'cough', 'sore_throat', 'runny_nose', 'headache', 'body_ache',
  'fatigue', 'chills', 'excessive_sweating', 'shortness_of_breath', 'wheezing',
  'chest_pain', 'nausea', 'vomiting', 'diarrhea', 'stomach_pain',
  'lower_right_abdominal_pain', 'loss_of_appetite', 'skin_rash', 'itching', 'sneezing', 'watery_eyes',
  'hives', 'skin_peeling', 'scaly_skin', 'hyperpigmentation',
  'red_spots', 'dry_skin', 'joint_pain', 'joint_stiffness', 'swelling',
  'back_pain', 'dizziness', 'blurred_vision', 'eye_redness', 'eye_pain',
  'ear_pain', 'hearing_loss', 'facial_pain', 'toothache', 'gum_bleeding',
  'anxiety', 'difficulty_sleeping', 'mood_swings', 'palpitations',
  'high_blood_pressure_history', 'frequent_urination', 'burning_urination',
  'excessive_thirst', 'blood_in_urine', 'weight_loss', 'weight_gain',
  'hair_loss', 'acne', 'muscle_cramps', 'numbness', 'constipation',
  'bloating', 'heartburn', 'yellowing_of_skin_eyes', 'dark_urine',
  'pale_skin', 'irregular_periods',
];

const CONDITIONS = [
  {
    condition: 'Common Cold',
    specialty: 'General Physician',
    symptoms: ['cough', 'sore_throat', 'runny_nose', 'headache', 'fatigue'],
    urgency: 'Mild',
  },
  {
    condition: 'Influenza (Flu)',
    specialty: 'General Physician',
    symptoms: ['fever', 'body_ache', 'chills', 'fatigue', 'headache', 'cough'],
    urgency: 'Moderate',
  },
  {
    condition: 'Dengue Fever',
    specialty: 'General Physician',
    symptoms: ['fever', 'joint_pain', 'body_ache', 'skin_rash', 'fatigue', 'nausea'],
    urgency: 'Moderate',
  },
  {
    condition: 'Typhoid Fever',
    specialty: 'General Physician',
    symptoms: ['fever', 'stomach_pain', 'loss_of_appetite', 'fatigue', 'headache', 'constipation'],
    urgency: 'Moderate',
  },
  {
    condition: 'Malaria',
    specialty: 'General Physician',
    symptoms: ['fever', 'chills', 'excessive_sweating', 'headache', 'body_ache', 'nausea'],
    urgency: 'Moderate',
  },
  {
    condition: 'Pneumonia / Respiratory Infection',
    specialty: 'Pulmonologist',
    symptoms: ['cough', 'shortness_of_breath', 'chest_pain', 'fever', 'fatigue'],
    urgency: 'Severe',
  },
  {
    condition: 'Asthma',
    specialty: 'Pulmonologist',
    symptoms: ['shortness_of_breath', 'wheezing', 'chest_pain', 'cough'],
    urgency: 'Moderate',
  },
  {
    condition: 'Bronchitis',
    specialty: 'Pulmonologist',
    symptoms: ['cough', 'chest_pain', 'fatigue', 'shortness_of_breath', 'fever'],
    urgency: 'Moderate',
  },
  {
    condition: 'Heart Disease (Cardiac Issue)',
    specialty: 'Cardiologist',
    symptoms: ['chest_pain', 'shortness_of_breath', 'palpitations', 'dizziness', 'high_blood_pressure_history'],
    urgency: 'Severe',
  },
  {
    condition: 'Hypertension (High Blood Pressure)',
    specialty: 'Cardiologist',
    symptoms: ['headache', 'dizziness', 'blurred_vision', 'chest_pain', 'high_blood_pressure_history'],
    urgency: 'Moderate',
  },
  {
    condition: 'Food Poisoning',
    specialty: 'Gastroenterologist',
    symptoms: ['vomiting', 'diarrhea', 'stomach_pain', 'nausea', 'fever', 'fatigue'],
    urgency: 'Moderate',
  },
  {
    condition: 'Appendicitis',
    specialty: 'Gastroenterologist',
    symptoms: ['lower_right_abdominal_pain', 'nausea', 'vomiting', 'fever', 'loss_of_appetite'],
    urgency: 'Severe',
  },
  {
    condition: 'Acid Reflux / GERD',
    specialty: 'Gastroenterologist',
    symptoms: ['heartburn', 'bloating', 'stomach_pain', 'nausea'],
    urgency: 'Mild',
  },
  {
    condition: 'Jaundice / Hepatitis',
    specialty: 'Gastroenterologist',
    symptoms: ['yellowing_of_skin_eyes', 'fatigue', 'loss_of_appetite', 'stomach_pain', 'nausea', 'dark_urine'],
    urgency: 'Severe',
  },
  {
    condition: 'Chickenpox',
    specialty: 'Dermatologist',
    symptoms: ['skin_rash', 'itching', 'fever', 'fatigue', 'red_spots'],
    urgency: 'Moderate',
  },
  {
    condition: 'Skin Allergy / Dermatitis',
    specialty: 'Dermatologist',
    symptoms: ['skin_rash', 'itching', 'red_spots', 'dry_skin'],
    urgency: 'Mild',
  },
  {
    condition: 'Seasonal Allergy',
    specialty: 'General Physician',
    symptoms: ['sneezing', 'watery_eyes', 'runny_nose', 'itching'],
    urgency: 'Mild',
  },
  {
    condition: 'Eczema / Dry Skin Flare',
    specialty: 'Dermatologist',
    symptoms: ['dry_skin', 'itching', 'skin_rash', 'scaly_skin'],
    urgency: 'Mild',
  },
  {
    condition: 'Hives / Skin Reaction',
    specialty: 'Dermatologist',
    symptoms: ['hives', 'itching', 'skin_rash', 'red_spots'],
    urgency: 'Moderate',
  },
  {
    condition: 'Acne / Hair Loss',
    specialty: 'Dermatologist',
    symptoms: ['acne', 'hair_loss', 'itching'],
    urgency: 'Mild',
  },
  {
    condition: 'Hyperpigmentation / Melasma',
    specialty: 'Dermatologist',
    symptoms: ['hyperpigmentation', 'dry_skin', 'skin_rash'],
    urgency: 'Mild',
  },
  {
    condition: 'Arthritis / Joint Disorder',
    specialty: 'Orthopedic',
    symptoms: ['joint_pain', 'joint_stiffness', 'swelling', 'muscle_cramps', 'numbness'],
    urgency: 'Moderate',
  },
  {
    condition: 'Kidney Stone',
    specialty: 'Urologist',
    symptoms: ['back_pain', 'stomach_pain', 'burning_urination', 'blood_in_urine', 'nausea'],
    urgency: 'Severe',
  },
  {
    condition: 'Urinary Tract Infection (UTI)',
    specialty: 'Urologist',
    symptoms: ['frequent_urination', 'burning_urination', 'fever', 'stomach_pain'],
    urgency: 'Moderate',
  },
  {
    condition: 'Eye Infection / Strain',
    specialty: 'Ophthalmologist',
    symptoms: ['eye_redness', 'eye_pain', 'blurred_vision'],
    urgency: 'Mild',
  },
  {
    condition: 'Ear Infection',
    specialty: 'ENT Specialist',
    symptoms: ['ear_pain', 'hearing_loss', 'fever'],
    urgency: 'Moderate',
  },
  {
    condition: 'Sinusitis',
    specialty: 'ENT Specialist',
    symptoms: ['headache', 'facial_pain', 'runny_nose', 'fever'],
    urgency: 'Mild',
  },
  {
    condition: 'Dental Issue',
    specialty: 'Dentist',
    symptoms: ['toothache', 'gum_bleeding'],
    urgency: 'Mild',
  },
  {
    condition: 'Anxiety Disorder',
    specialty: 'Psychiatrist',
    symptoms: ['anxiety', 'difficulty_sleeping', 'mood_swings', 'palpitations', 'fatigue'],
    urgency: 'Moderate',
  },
  {
    condition: 'Diabetes (Type 2)',
    specialty: 'Endocrinologist',
    symptoms: ['frequent_urination', 'excessive_thirst', 'fatigue', 'weight_loss', 'blurred_vision'],
    urgency: 'Moderate',
  },
  {
    condition: 'Thyroid Disorder (Hypothyroidism)',
    specialty: 'Endocrinologist',
    symptoms: ['weight_gain', 'fatigue', 'hair_loss', 'dry_skin', 'mood_swings', 'constipation'],
    urgency: 'Moderate',
  },
  {
    condition: 'PCOS (Hormonal Imbalance)',
    specialty: 'Gynecologist',
    symptoms: ['irregular_periods', 'weight_gain', 'acne', 'hair_loss', 'mood_swings'],
    urgency: 'Moderate',
  },
  {
    condition: 'Anemia',
    specialty: 'General Physician',
    symptoms: ['fatigue', 'pale_skin', 'dizziness', 'shortness_of_breath', 'headache'],
    urgency: 'Moderate',
  },
  {
    condition: 'Migraine',
    specialty: 'Neurologist',
    symptoms: ['headache', 'dizziness', 'blurred_vision', 'numbness'],
    urgency: 'Moderate',
  },
];

module.exports = { SYMPTOMS, CONDITIONS };
