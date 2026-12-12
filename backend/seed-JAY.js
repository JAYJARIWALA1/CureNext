// Run this once with: node seed.js
// Populates the database with sample doctors (matching the specialties
// used in data/symptomData.js) and one admin account for the dashboard.

require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const doctors = [
  { name: 'Dr. Anjali Mehta', specialty: 'General Physician', experienceYears: 8, fee: 300,
    address: '12 MG Road, Andheri West, Mumbai',
    availability: [{ day: 'Mon', slots: ['10:00 AM', '11:00 AM', '4:00 PM'] }, { day: 'Wed', slots: ['10:00 AM', '11:00 AM'] }] },
  { name: 'Dr. Rohan Kapoor', specialty: 'Pulmonologist', experienceYears: 12, fee: 500,
    address: '45 Park Street, Kolkata',
    availability: [{ day: 'Tue', slots: ['9:00 AM', '10:00 AM'] }, { day: 'Thu', slots: ['2:00 PM', '3:00 PM'] }] },
  { name: 'Dr. Priya Nair', specialty: 'Cardiologist', experienceYears: 15, fee: 800,
    address: '3rd Floor, City Heart Complex, Ahmedabad',
    availability: [{ day: 'Mon', slots: ['9:00 AM', '10:00 AM'] }, { day: 'Fri', slots: ['11:00 AM'] }] },
  { name: 'Dr. Vikram Singh', specialty: 'Gastroenterologist', experienceYears: 10, fee: 600,
    address: '22 Residency Road, Bengaluru',
    availability: [{ day: 'Wed', slots: ['3:00 PM', '4:00 PM'] }, { day: 'Sat', slots: ['10:00 AM'] }] },
  { name: 'Dr. Sneha Reddy', specialty: 'Dermatologist', experienceYears: 7, fee: 450,
    address: '8 Civil Lines, Surat',
    availability: [{ day: 'Tue', slots: ['11:00 AM', '12:00 PM'] }, { day: 'Fri', slots: ['4:00 PM'] }] },
  { name: 'Dr. Arjun Malhotra', specialty: 'Orthopedic', experienceYears: 14, fee: 700,
    address: '56 Camp Road, Pune',
    availability: [{ day: 'Mon', slots: ['2:00 PM', '3:00 PM'] }, { day: 'Thu', slots: ['10:00 AM'] }] },
  { name: 'Dr. Kavita Iyer', specialty: 'Ophthalmologist', experienceYears: 9, fee: 400,
    address: '14 Sector 17, Chandigarh',
    availability: [{ day: 'Wed', slots: ['9:00 AM', '10:00 AM'] }] },
  { name: 'Dr. Manish Gupta', specialty: 'ENT Specialist', experienceYears: 11, fee: 450,
    address: '9 Anna Salai, Chennai',
    availability: [{ day: 'Tue', slots: ['3:00 PM', '4:00 PM'] }, { day: 'Sat', slots: ['11:00 AM'] }] },
  { name: 'Dr. Ritu Sharma', specialty: 'Dentist', experienceYears: 6, fee: 350,
    address: '31 MI Road, Jaipur',
    availability: [{ day: 'Mon', slots: ['10:00 AM', '11:00 AM'] }, { day: 'Fri', slots: ['2:00 PM'] }] },
  { name: 'Dr. Aditya Rao', specialty: 'Psychiatrist', experienceYears: 13, fee: 900,
    address: '17 Hazratganj, Lucknow',
    availability: [{ day: 'Thu', slots: ['4:00 PM', '5:00 PM'] }] },
  { name: 'Dr. Neha Joshi', specialty: 'Urologist', experienceYears: 10, fee: 550,
    address: '5 Banjara Hills, Hyderabad',
    availability: [{ day: 'Wed', slots: ['11:00 AM'] }, { day: 'Sat', slots: ['9:00 AM'] }] },
  { name: 'Dr. Suresh Pillai', specialty: 'Endocrinologist', experienceYears: 16, fee: 750,
    address: '88 Salt Lake, Kolkata',
    availability: [{ day: 'Tue', slots: ['10:00 AM'] }, { day: 'Fri', slots: ['12:00 PM'] }] },
  { name: 'Dr. Meera Krishnan', specialty: 'Neurologist', experienceYears: 18, fee: 900,
    address: '2 Nehru Place, New Delhi',
    availability: [{ day: 'Mon', slots: ['12:00 PM'] }, { day: 'Thu', slots: ['11:00 AM'] }] },
  { name: 'Dr. Pooja Desai', specialty: 'Gynecologist', experienceYears: 12, fee: 550,
    address: '19 FC Road, Pune',
    availability: [{ day: 'Tue', slots: ['10:00 AM', '11:00 AM'] }, { day: 'Fri', slots: ['3:00 PM'] }] },
];

// Keep three real alternatives per specialty, but make each profile
// meaningfully different instead of cloning one doctor three times.
const seededDoctors = doctors.flatMap((doctor, index) => {
  const alternateNamesOne = [
    'Aisha Khan', 'Farah Shah', 'Nandita Joshi', 'Sara Menon', 'Ira Kulkarni', 'Rhea Bansal', 'Tanya Sethi',
    'Madhav Rao', 'Kriti Jain', 'Zoya Mirza', 'Ananya Bose', 'Leena Mathew', 'Simran Gill', 'Aarav Kapoor',
  ];
  const alternateNamesTwo = [
    'Karan Patel', 'Maya Deshmukh', 'Ishaan Verma', 'Kabir Sen', 'Nikhil Arora', 'Devika Mehta', 'Yash Thakur',
    'Raghav Iyer', 'Aditi Mallick', 'Sameer Dutta', 'Vivek Nair', 'Pallavi Roy', 'Harsh Vora', 'Neel Chawla',
  ];
  const alternateDays = [
    [{ day: 'Tue', slots: ['9:00 AM', '12:00 PM'] }, { day: 'Thu', slots: ['3:00 PM', '5:00 PM'] }],
    [{ day: 'Wed', slots: ['10:00 AM', '1:00 PM'] }, { day: 'Sat', slots: ['9:00 AM', '11:00 AM'] }],
  ];
  const city = doctor.address.split(',').pop().trim();
  return [
    doctor,
    {
      ...doctor,
      name: `Dr. ${alternateNamesOne[index]}`,
      experienceYears: Math.max(4, doctor.experienceYears - 3),
      rating: 4.4,
      fee: doctor.fee + 50,
      address: `CarePlus Clinic, ${city}`,
      availability: alternateDays[0],
    },
    {
      ...doctor,
      name: `Dr. ${alternateNamesTwo[index]}`,
      experienceYears: doctor.experienceYears + 2,
      rating: 4.3,
      fee: doctor.fee + 100,
      address: `City Health Centre, ${city}`,
      availability: alternateDays[1],
    },
  ];
});

const seed = async () => {
  await connectDB();

  await Doctor.deleteMany({});
  await Doctor.insertMany(seededDoctors);
  console.log(`Seeded ${seededDoctors.length} doctors.`);

  const adminEmail = 'admin@clinic.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      name: 'Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
    });
    console.log('Seeded admin account -> email: admin@clinic.com | password: admin123');
  } else {
    console.log('Admin account already exists, skipped.');
  }

  console.log('Seeding complete.');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
