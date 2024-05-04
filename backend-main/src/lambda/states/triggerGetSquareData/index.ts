import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { GetPosDataInput, Pos } from '../../pos/PosDTO';
import { Store } from '../../store/StoreDTO';

export const handler = async (
  event: {
    store?: {
      Payload: Store;
    };
    pos?: {
      Payload: Pos;
    };
  },
  _: Context,
  callback: Callback
) => {
  console.log(event);

  const stateMachineArn = process.env.STATE_MACHINE_ARN;
  const stepfunctions = new StepFunctions();
  const storeId = event.store?.Payload.id || event.pos?.Payload.storeId;
  try {
    if (!storeId) {
      console.log('Missing store id! ');
      throw new Error('Missing input.');
    }

    const input = {
      storeId,
    } as GetPosDataInput;

    if (stateMachineArn) {
      await stepfunctions
        .startExecution({
          stateMachineArn,
          input: JSON.stringify({
            input,
            originalEvent: event,
          }),
        })
        .promise();

      callback(null, event);
    } else {
      console.log('no state machine ARN');
    }
  } catch (error) {
    console.log('Failed to trigger GetSquareData: ', JSON.stringify(error));
  }

  callback(null, event);
};
