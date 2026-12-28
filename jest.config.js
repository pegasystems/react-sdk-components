// eslint-disable-next-line strict
module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/packages/react-sdk-components/tests/unit/'],
  preset: 'ts-jest',
  transform: {
    '^.+\\.(t|j)sx?$': 'ts-jest'
  },
  // lodash-es ships only ES modules, so it must be transformed for Jest
  transformIgnorePatterns: ['/node_modules/(?!lodash-es/)'],
  setupFilesAfterEnv: ['<rootDir>/packages/react-sdk-components/tests/setupTests.js'],
  coverageDirectory: 'tests/coverage'
};
