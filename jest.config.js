module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx)$': 'babel-jest'
  },
  transformIgnorePatterns: [
    'node_modules/(?!(three|@react-three|@react-three/drei|@react-three/fiber)/)'
  ],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '^three/examples/jsm/(.*)$': '<rootDir>/node_modules/three/examples/jsm/$1'
  },
  testMatch: ['**/__tests__/**/*.(js|jsx)', '**/?(*.)+(spec|test).(js|jsx)'],
  collectCoverageFrom: [
    'src/**/*.{js,jsx}', 
    '!src/**/*.d.ts',
    '!src/index.jsx',
    '!src/components/Viewer.jsx',
    '!src/components/Hotspot.jsx'
  ],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  coverageThreshold: {
    global: {
      lines: 80,
      functions: 80,
      branches: 80,
      statements: 80
    }
  },
  coverageReporters: ['json', 'lcov', 'text', 'clover'],
  coverageDirectory: 'coverage'
};
