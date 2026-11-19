const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dns = require('dns');

// DNS server fallback for MongoDB Atlas SRV resolution
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}

require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Request = require('../models/Request');
const Response = require('../models/Response');
const Donation = require('../models/Donation');

// Pakistani Cities with realistic base coordinates
const CITIES = [
  { name: 'Karachi', coords: [67.0011, 24.8607] },
  { name: 'Lahore', coords: [74.3587, 31.5204] },
  { name: 'Islamabad', coords: [73.0479, 33.6844] },
  { name: 'Rawalpindi', coords: [73.0169, 33.5651] },
  { name: 'Multan', coords: [71.5249, 30.1575] },
  { name: 'Peshawar', coords: [71.5249, 34.0151] },
  { name: 'Faisalabad', coords: [73.0791, 31.4504] }
];

const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

const DONOR_NAMES = [
  'Dr. Usman Tariq', 'Hamza Ahmed', 'Ayesha Malik', 'Bilal Hassan', 'Zainab Qureshi',
  'Fatima Noor', 'Ali Raza', 'Omer Farooq', 'Sana Javed', 'Mustafa Khan',
  'Hira Mani', 'Kamran Akmal', 'Mehwish Hayat', 'Shahid Afridi', 'Mahira Khan',
  'Fawad Afzal', 'Iqra Aziz', 'Atif Aslam', 'Sajal Aly', 'Babar Azam',
  'Nida Yasir', 'Danish Taimoor', 'Ayeza Khan', 'Shaheen Afridi', 'Haris Rauf',
  'Shadab Khan', 'Mohammad Rizwan', 'Naseem Shah', 'Sarah Khan', 'Falak Shabir'
];

const HOSPITALS = [
  { name: 'Aga Khan University Hospital', city: 'Karachi', coords: [67.0747, 24.8924] },
  { name: 'Civil Hospital Karachi', city: 'Karachi', coords: [67.0101, 24.8588] },
  { name: 'Shaukat Khanum Memorial Hospital', city: 'Lahore', coords: [74.2818, 31.4822] },
  { name: 'Services Hospital', city: 'Lahore', coords: [74.3387, 31.5414] },
  { name: 'Pakistan Institute of Medical Sciences (PIMS)', city: 'Islamabad', coords: [73.0551, 33.7088] },
  { name: 'Holy Family Hospital', city: 'Rawalpindi', coords: [73.0722, 33.6331] },
  { name: 'Nishtar Hospital', city: 'Multan', coords: [71.4419, 30.1895] },
  { name: 'Lady Reading Hospital', city: 'Peshawar', coords: [71.5724, 34.0118] }
];

const seedData = async () => {
  try {
    console.log('[Seed Engine]: Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI, { autoIndex: true });
    console.log(`[Seed Engine]: Connected to ${mongoose.connection.host} (${mongoose.connection.name})`);

    // Clean existing data
    console.log('[Seed Engine]: Purging existing records...');
    await Promise.all([
      User.deleteMany({}),
      Request.deleteMany({}),
      Response.deleteMany({}),
      Donation.deleteMany({})
    ]);

    // 1. Create Default Admin
    console.log('[Seed Engine]: Creating Super Admin account...');
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@lifelink.org',
      passwordHash: 'AdminPassword123!',
      phone: '+92 300 0000000',
      role: 'admin',
      city: 'Islamabad',
      location: { type: 'Point', coordinates: [73.0479, 33.6844] },
      isVerified: true
    });

    // 2. Create Demo Requester
    console.log('[Seed Engine]: Creating Demo Requester account...');
    const demoRequester = await User.create({
      name: 'Zubair Rafiq',
      email: 'requester@lifelink.org',
      passwordHash: 'Requester123!',
      phone: '+92 321 8889999',
      role: 'requester',
      city: 'Lahore',
      location: { type: 'Point', coordinates: [74.3587, 31.5204] },
      isVerified: true
    });

    // 3. Create Demo Donor
    console.log('[Seed Engine]: Creating Demo Donor account...');
    const demoDonor = await User.create({
      name: 'Hamza Donor',
      email: 'donor@lifelink.org',
      passwordHash: 'Donor123!',
      phone: '+92 333 7776655',
      role: 'donor',
      bloodGroup: 'O-', // Universal donor
      city: 'Karachi',
      location: { type: 'Point', coordinates: [67.0011, 24.8607] },
      isAvailable: true,
      lastDonationDate: new Date(Date.now() - 110 * 24 * 60 * 60 * 1000), // > 90 days
      isVerified: true
    });

    // 4. Seed 30 Realistic Donors Across Pakistan
    console.log('[Seed Engine]: Generating 30 verified voluntary donors...');
    const createdDonors = [];

    for (let i = 0; i < DONOR_NAMES.length; i++) {
      const cityObj = CITIES[i % CITIES.length];
      const bloodGroup = BLOOD_GROUPS[i % BLOOD_GROUPS.length];

      // Add slight randomized jitter to coordinates (~2 to 10km)
      const lngJitter = (Math.random() - 0.5) * 0.08;
      const latJitter = (Math.random() - 0.5) * 0.08;
      const coords = [cityObj.coords[0] + lngJitter, cityObj.coords[1] + latJitter];

      // Cooldown distribution
      const isEligible = i % 4 !== 0; // 75% eligible
      const lastDonationDate = isEligible
        ? (i % 2 === 0 ? null : new Date(Date.now() - 100 * 24 * 60 * 60 * 1000))
        : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // within 30 days

      const donor = await User.create({
        name: DONOR_NAMES[i],
        email: `donor${i + 1}@lifelink.org`,
        passwordHash: 'DonorPassword123!',
        phone: `+92 30${i % 9} ${Math.floor(1000000 + Math.random() * 9000000)}`,
        role: 'donor',
        bloodGroup,
        city: cityObj.name,
        location: { type: 'Point', coordinates: coords },
        isAvailable: i % 6 !== 0, // 85% available
        lastDonationDate,
        isVerified: true
      });
      createdDonors.push(donor);
    }

    // 5. Create Sample Emergency Blood Requests
    console.log('[Seed Engine]: Generating sample emergency blood tickets...');
    const createdRequests = [];

    const REQUEST_DATA = [
      {
        patientName: 'Baby Ayaan (6 months)',
        bloodGroup: 'O-',
        unitsNeeded: 2,
        hospital: 'Aga Khan University Hospital, Ward 3B',
        city: 'Karachi',
        coords: [67.0747, 24.8924],
        urgency: 'critical',
        note: 'Pediatric cardiac surgery in progress. Immediate O- whole blood required.',
        status: 'open'
      },
      {
        patientName: 'Tariq Mehmood',
        bloodGroup: 'B+',
        unitsNeeded: 3,
        hospital: 'Shaukat Khanum Memorial Hospital',
        city: 'Lahore',
        coords: [74.2818, 31.4822],
        urgency: 'urgent',
        note: 'Leukemia patient undergoing chemotherapy. Platelets required.',
        status: 'open'
      },
      {
        patientName: 'Mrs. Kaneez Fatima',
        bloodGroup: 'A+',
        unitsNeeded: 2,
        hospital: 'Pakistan Institute of Medical Sciences (PIMS)',
        city: 'Islamabad',
        coords: [73.0551, 33.7088],
        urgency: 'urgent',
        note: 'Post-delivery postpartum hemorrhage in gynecology ICU.',
        status: 'open'
      },
      {
        patientName: 'Muhammad Salman',
        bloodGroup: 'AB-',
        unitsNeeded: 1,
        hospital: 'Holy Family Hospital',
        city: 'Rawalpindi',
        coords: [73.0722, 33.6331],
        urgency: 'critical',
        note: 'Highway road trauma patient. Rare AB- blood required immediately.',
        status: 'open'
      },
      {
        patientName: 'Zahid Hussain',
        bloodGroup: 'O+',
        unitsNeeded: 4,
        hospital: 'Nishtar Hospital, Emergency Unit',
        city: 'Multan',
        coords: [71.4419, 30.1895],
        urgency: 'normal',
        note: 'Orthopedic joint replacement surgery scheduled.',
        status: 'fulfilled'
      }
    ];

    for (const rData of REQUEST_DATA) {
      const neededBy = new Date(Date.now() + (rData.urgency === 'critical' ? 4 : 24) * 60 * 60 * 1000);
      const reqDoc = await Request.create({
        requester: demoRequester._id,
        patientName: rData.patientName,
        bloodGroup: rData.bloodGroup,
        unitsNeeded: rData.unitsNeeded,
        hospital: rData.hospital,
        city: rData.city,
        location: { type: 'Point', coordinates: rData.coords },
        urgency: rData.urgency,
        neededBy,
        note: rData.note,
        status: rData.status
      });
      createdRequests.push(reqDoc);
    }

    // 6. Create Responses & Past Completed Donations
    console.log('[Seed Engine]: Generating sample responses & completed donations...');
    const firstRequest = createdRequests[0]; // O- critical in Karachi
    const matchingKarachiDonors = createdDonors.filter((d) => d.city === 'Karachi');

    if (matchingKarachiDonors.length >= 2) {
      // 1 Accepted response
      await Response.create({
        request: firstRequest._id,
        donor: matchingKarachiDonors[0]._id,
        status: 'accepted',
        respondedAt: new Date(Date.now() - 15 * 60 * 1000)
      });

      // 1 Pending response
      await Response.create({
        request: firstRequest._id,
        donor: matchingKarachiDonors[1]._id,
        status: 'pending',
        respondedAt: new Date(Date.now() - 5 * 60 * 1000)
      });
    }

    // Record fulfilled donation for the 5th request
    const fulfilledRequest = createdRequests[4];
    const multanDonor = createdDonors.find((d) => d.city === 'Multan');
    if (multanDonor) {
      await Donation.create({
        donor: multanDonor._id,
        request: fulfilledRequest._id,
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        units: 2
      });
    }

    console.log('\n======================================================');
    console.log('🌟 LIFELINK DATABASE SEEDING COMPLETED SUCCESSFULLY! 🌟');
    console.log('======================================================');
    console.log('Sample Accounts Ready for Login:');
    console.log('1. Super Admin:');
    console.log('   Email:    admin@lifelink.org');
    console.log('   Password: AdminPassword123!');
    console.log('2. Requester:');
    console.log('   Email:    requester@lifelink.org');
    console.log('   Password: Requester123!');
    console.log('3. Voluntary Donor:');
    console.log('   Email:    donor@lifelink.org');
    console.log('   Password: Donor123!');
    console.log('Total Donors Seeded: 31 (across 7 major cities with coordinates)');
    console.log('Total Emergency Tickets: 5');
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seedData();
