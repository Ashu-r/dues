module.exports = {
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'expo',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  plugins: ['prettier', 'react', 'react-native'],
  rules: {
    'prettier/prettier': ['error', { endOfLine: 'auto' }],
  },
};
