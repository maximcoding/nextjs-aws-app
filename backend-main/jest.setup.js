const { setupTables } = require('./src/utils/dynamoDBClient/__mocks__/setup');

jest.mock('@utils/prisma');

module.exports = async function () {
  return setupTables();
};
