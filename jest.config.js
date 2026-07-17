const expoPreset = require('jest-expo/jest-preset');

module.exports = {
  ...expoPreset,
  moduleNameMapper: {
    // Route the app's real sqlite connection to an in-memory test double so
    // data-layer tests run against actual SQL semantics instead of mocks.
    // Must come before the tsconfig-derived '@/(.*)' mapping below so it
    // wins for this one path.
    '^@/drizzle/db$': '<rootDir>/test/dbTestDouble.ts',
    ...expoPreset.moduleNameMapper,
  },
  collectCoverageFrom: [
    'utils/**/*.ts',
    'constants/**/*.ts',
    'db/**/*.ts',
    '!**/*.d.ts',
  ],
};
