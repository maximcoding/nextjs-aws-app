import { Context, Callback } from 'aws-lambda';
import { getClient } from '@utils/prisma';
import { GetPosDataInput, Pos } from '../../PosDTO';

export const handler = async (
  event: {
    input: GetPosDataInput;
  },
  context: Context,
  callback: Callback
): Promise<Pos | undefined> => {
  console.log(event, context);
  try {
    const prisma = await getClient();
    const store = await prisma.store.findFirst({
      where: {
        id: event.input.storeId,
      },
    });

    if (!store || !store.pos) {
      throw new Error(`POS not found for store! (${event.input.storeId})`);
    }

    return {
      merchantId: store.pos.posData?.merchantId,
      locationId: store.pos.posData?.locationId,
      accessToken: store.pos.posData?.accessToken,
      status: store.pos.status,
      type: store.pos.type,
      storeId: store.id,
    };
  } catch (err) {
    console.log('Failed to create POS: ', err.message);
    callback(err, event);
    return;
  }
};
