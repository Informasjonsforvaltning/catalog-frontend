export default {
  displayName: "catalog-admin",
  preset: "../../jest.preset.js",
  moduleNameMapper: {
    "\\.(css|less)$": "<rootDir>/__mocks__/emptyMock.js",
    "^@digdir/designsystemet-(theme|css)(?:/.*)?$":
      "<rootDir>/__mocks__/emptyMock.js",
    "^@fellesdatakatalog/ui$": "<rootDir>/../../jest.fdk-ui-mock.js",
  },
  transform: {
    "^(?!.*\\.(js|jsx|ts|tsx|css|json)$)": "@nx/react/plugins/jest",
    "^.+\\.[tj]sx?$": ["babel-jest", { presets: ["@nx/next/babel"] }],
  },
  moduleFileExtensions: ["ts", "tsx", "js", "jsx"],
  coverageDirectory: "../../coverage/apps/catalog-admin",
  setupFilesAfterEnv: ["../../libs/utils/src/lib/tests/setupMocks.js"],
};
