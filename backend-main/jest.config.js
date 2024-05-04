module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testTimeout: 20000,
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '/opt/nodejs/cloverClient':
      '<rootDir>/src/layers/cloverClient/nodejs/cloverClient',
    '/opt/nodejs/cryptoUtil':
      '<rootDir>/src/layers/cryptoUtils/nodejs/cryptoUtils',
  },
};
