const { initializeDatabase } = require('./db/database');
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

async function runTests() {
  console.log('--- STARTING MARATHI MATRIMONY PORTAL API INTEGRATION TESTS ---');

  // 1. Initialize DB in-memory or temporary file
  const db = await initializeDatabase();
  console.log('[TEST] Database initialized successfully.');

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.set('db', db);

  // Mount routes
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/profiles', require('./routes/profiles'));
  app.use('/api/interests', require('./routes/interests'));
  app.use('/api/payments', require('./routes/payments'));
  app.use('/api/stories', require('./routes/stories'));
  app.use('/api/ads', require('./routes/ads'));
  app.use('/api/admin', require('./routes/admin'));

  const server = app.listen(5099, async () => {
    console.log('[TEST] Test Server running on port 5099.');

    try {
      // Test A: Send OTP
      console.log('\n[TEST A] Testing OTP Initiation...');
      const otpRes = await fetch('http://localhost:5099/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: '9988776655' })
      });
      const otpData = await otpRes.json();
      if (otpData.success && otpData.otp) {
        console.log(`[PASS] OTP successfully triggered. Received test code: ${otpData.otp}`);
      } else {
        throw new Error('OTP send failed.');
      }

      // Test B: Verify OTP & Register
      console.log('\n[TEST B] Testing User Registration...');
      const regRes = await fetch('http://localhost:5099/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: '9988776655',
          otp: otpData.otp,
          password: 'testpassword123'
        })
      });
      const regData = await regRes.json();
      if (regData.success && regData.token) {
        console.log('[PASS] Registration completed successfully. Auth token received.');
      } else {
        throw new Error(`Registration failed: ${regData.message}`);
      }

      // Test C: User Login
      console.log('\n[TEST C] Testing Password Login...');
      const loginRes = await fetch('http://localhost:5099/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: '9988776655',
          password: 'testpassword123'
        })
      });
      const loginData = await loginRes.json();
      if (loginData.success && loginData.token) {
        console.log('[PASS] Login authenticated successfully.');
      } else {
        throw new Error('Login credentials rejected.');
      }

      // Test D: Submit Profile
      console.log('\n[TEST D] Testing Profile Wizard Submission...');
      const profRes = await fetch('http://localhost:5099/api/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${loginData.token}`
        },
        body: JSON.stringify({
          full_name: 'अमित ज्ञानेश साने',
          gender: 'Male',
          dob: '1995-10-15',
          age: 30,
          height: 5.8,
          weight: 70,
          blood_group: 'AB+',
          marital_status: 'Never Married',
          religion: 'Hindu',
          caste: 'Maratha',
          sub_caste: 'Deshmukh',
          gotra: 'Angiras',
          kuldaivat: 'Khandoba',
          native_place: 'Satara',
          current_address: 'Sadashiv Peth, Pune',
          state: 'Maharashtra',
          district: 'Pune',
          taluka: 'Haveli',
          education_level: 'Graduate',
          college_name: 'Wadia College',
          education_specialization: 'B.Sc Physics',
          profession: 'Software Engineer',
          company_name: 'Cognizant',
          job_position: 'Analyst',
          monthly_income: 60000,
          annual_income: 720000,
          father_name: 'ज्ञानेश साने',
          father_profession: 'निवृत्त बँक मॅनेजर',
          mother_name: 'सुमन साने',
          mother_profession: 'गृहिणी',
          brothers_count: 0,
          sisters_count: 1,
          family_type: 'Nuclear',
          family_financial_status: 'Middle Class',
          bio: 'वाचनाची आवड असलेले सुशिक्षित वर.',
          relatives: [
            { relation_type: 'Mama', name: 'आनंद देशपांडे', village: 'Karad', profession: 'शेती', contact_number: '9898989898' }
          ]
        })
      });
      const profData = await profRes.json();
      if (profData.success) {
        console.log('[PASS] Profile Wizard saved data successfully.');
      } else {
        throw new Error(`Profile creation failed: ${profData.message}`);
      }

      // Test E: Search Profiles (Maratha Caste in Pune)
      console.log('\n[TEST E] Testing Profile Search Filter...');
      const searchRes = await fetch('http://localhost:5099/api/profiles/search?gender=Male&caste=Maratha&district=Pune', {
        headers: { 'Authorization': `Bearer ${loginData.token}` }
      });
      const searchData = await searchRes.json();
      if (searchData.success && searchData.results.length > 0) {
        console.log(`[PASS] Search filtered correctly. Matches count: ${searchData.results.length}`);
      } else {
        throw new Error('Search did not return expected results.');
      }

      // Test F: Secure Document Check
      console.log('\n[TEST F] Testing Document Upload Security Privacy...');
      // Admin token mock for verification
      const adminLoginRes = await fetch('http://localhost:5099/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: '9999999999',
          password: 'admin123'
        })
      });
      const adminLoginData = await adminLoginRes.json();

      // Request secure document download with user token vs admin token
      const tryUserGetDoc = await fetch('http://localhost:5099/api/admin/documents/doc-test.pdf', {
        headers: { 'Authorization': `Bearer ${loginData.token}` }
      });
      console.log(`[INFO] Requesting secure document with USER token returned status: ${tryUserGetDoc.status}`);
      
      const tryAdminGetDoc = await fetch('http://localhost:5099/api/admin/documents/doc-test.pdf', {
        headers: { 'Authorization': `Bearer ${adminLoginData.token}` }
      });
      console.log(`[INFO] Requesting secure document with ADMIN token returned status: ${tryAdminGetDoc.status}`);

      if (tryUserGetDoc.status === 403 && tryAdminGetDoc.status !== 401 && tryAdminGetDoc.status !== 403) {
        console.log('[PASS] Security verification passed. Documents are private and only readable by Administrators.');
      } else {
        throw new Error('Security logic compromised: User allowed to access admin document files.');
      }

      console.log('\n--- ALL API INTEGRATION TESTS PASSED SUCCESSFULLY! ---');
      server.close();
      process.exit(0);

    } catch (err) {
      console.error(`\n[FAIL] Test pipeline crashed: ${err.message}`);
      server.close();
      process.exit(1);
    }
  });
}

runTests();
