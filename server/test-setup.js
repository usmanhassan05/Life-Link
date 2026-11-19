/**
 * Phase 1 Syntax & Module Integrity Verification Script
 */
try {
  console.log('Testing module imports...');
  require('./src/models/User');
  require('./src/models/Request');
  require('./src/models/Response');
  require('./src/models/Donation');
  console.log('✓ All 4 Mongoose models compiled successfully');

  require('./src/utils/bloodCompatibility');
  require('./src/utils/tokens');
  console.log('✓ Utility modules verified');

  require('./src/middleware/auth');
  require('./src/middleware/roles');
  require('./src/middleware/validator');
  require('./src/middleware/rateLimiter');
  require('./src/middleware/errorHandler');
  console.log('✓ All middleware modules verified');

  require('./src/services/emailService');
  require('./src/services/matchingService');
  console.log('✓ All service modules verified');

  require('./src/sockets/socketHandler');
  console.log('✓ Socket handlers verified');

  require('./src/controllers/authController');
  require('./src/controllers/donorController');
  require('./src/controllers/requestController');
  require('./src/controllers/responseController');
  require('./src/controllers/adminController');
  console.log('✓ All controllers verified');

  require('./src/routes/authRoutes');
  require('./src/routes/donorRoutes');
  require('./src/routes/requestRoutes');
  require('./src/routes/responseRoutes');
  require('./src/routes/adminRoutes');
  console.log('✓ All express routes verified');

  console.log('\n🌟 Phase 1 Backend Architecture Verification PASSED! 🌟');
} catch (err) {
  console.error('Integrity test failed:', err);
  process.exit(1);
}
