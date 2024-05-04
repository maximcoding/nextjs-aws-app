import { getS3Client } from '@utils/s3-client';
import { getClient as getPrismaClient } from '@utils/prisma';
import { getClient as getDocumentClient } from '@utils/dynamo-db-client';
import getProps from './getProps';
import processCustomer from './processCustomer';
import getStoreData from './getStoreData';

const processLegacyPosCustomers = async () => {
  try {
    const { fileKey, dynamoDBConsumerPosTable } = getProps();

    const s3 = getS3Client();

    const fileToProcess = await s3.getObjectAsString(fileKey);

    if (!fileToProcess) {
      throw new Error(`File for key: ${fileKey} not found`);
    }

    const customersList = JSON.parse(fileToProcess);

    if (!Array.isArray(customersList)) {
      throw new Error('Invalid file type - should be an array of customers');
    }

    console.log('Customers to process: ', customersList.length);

    const prisma = await getPrismaClient();
    const documentClient = getDocumentClient();

    const [storeId] = fileKey.split('/');

    const storeData = await getStoreData({ storeId, prisma });
    const { posType, address, currency } = storeData;

    const processingResults = await prisma.$transaction(
      async (tx) =>
        await Promise.allSettled(
          customersList.map((customer) =>
            processCustomer({
              customer,
              storeId,
              storeCurrency: currency,
              posType,
              address,
              tx,
              documentClient,
              consumerTableName: dynamoDBConsumerPosTable,
            })
          )
        )
    );

    const groupedProcessingResults = processingResults.reduce(
      (acc, { status }) => ({
        ...acc,
        ...(status === 'fulfilled'
          ? { processed: acc.processed + 1 }
          : { failed: acc.failed + 1 }),
      }),
      { processed: 0, failed: 0 }
    );

    console.log('Customers processing results: ', groupedProcessingResults);
  } catch (error) {
    console.error(
      'Processing legacy POS customers failed with an error: ',
      error.message
    );
  }
};

processLegacyPosCustomers();
