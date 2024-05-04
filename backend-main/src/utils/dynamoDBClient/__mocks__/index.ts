import { setupTable, setupTables } from './setup';
const originalExports = jest.requireActual('../');

module.exports = {
  ...originalExports,
  _setupTable: setupTable,
  _setupTables: setupTables,
};
