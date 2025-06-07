// Simple test file to verify the enhanced dues functionality
import logger from '../logger';
import {
  addDueWithValidation,
  formatAmount,
  getDuesBetweenUsers,
  getNetBalance,
  getUserDueSummary,
  getUsersWithDues,
  parseAmount,
} from './dues';

// Test data
const TEST_USER_1 = 1;
const TEST_USER_2 = 2;

export async function testDuesDataLayer() {
  logger.info('Testing enhanced dues data layer...');

  try {
    // Test amount formatting
    logger.info('Amount formatting test:');
    logger.info('formatAmount(1000):', formatAmount(1000)); // Should be "10.00"
    logger.info('parseAmount("10.50"):', parseAmount('10.50')); // Should be 1050

    // Test adding a due with validation
    logger.info('\nAdding test due...');
    const testDue = await addDueWithValidation(
      TEST_USER_1,
      TEST_USER_2,
      parseAmount('25.50'),
      'Test coffee expense',
    );
    logger.info('Added due:', testDue);

    // Test getting net balance
    logger.info('\nGetting net balance...');
    const balance = await getNetBalance(TEST_USER_1, TEST_USER_2);
    logger.info('Net balance:', balance);

    // Test getting dues between users
    logger.info('\nGetting dues between users...');
    const dues = await getDuesBetweenUsers(TEST_USER_1, TEST_USER_2);
    logger.info('Dues between users:', dues);

    // Test user due summary
    logger.info('\nGetting user due summary...');
    const summary = await getUserDueSummary(TEST_USER_1);
    logger.info('User 1 summary:', summary);

    // Test users with dues
    logger.info('\nGetting users with dues...');
    const usersWithDues = await getUsersWithDues(TEST_USER_1);
    logger.info('Users with dues for user 1:', usersWithDues);

    logger.info('\nDues data layer test completed successfully!');
  } catch (error) {
    logger.error('Error testing dues data layer:', error);
  }
}

// Export for potential use in development
export const duesTestUtils = {
  testDuesDataLayer,
  TEST_USER_1,
  TEST_USER_2,
};
