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
    'react/react-in-jsx-scope': 'off',
    'prettier/prettier': ['error', { endOfLine: 'auto' }],
  },
};
