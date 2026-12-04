const path = require("path");
const nxPreset = require("@nx/jest/preset").default;

module.exports = {
  ...nxPreset,
  moduleNameMapper: {
    ...(nxPreset.moduleNameMapper ?? {}),
    "^@fellesdatakatalog/ui$": path.join(__dirname, "jest.fdk-ui-mock.js"),
  },
  setupFiles: [path.join(__dirname, "jest.shim.js")],
};
