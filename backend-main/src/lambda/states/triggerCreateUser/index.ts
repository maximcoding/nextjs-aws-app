import { StepFunctions } from 'aws-sdk';
import { Callback, Context, PreSignUpTriggerEvent } from 'aws-lambda';
import { CognitoUser } from '../../user/validators';

export const handler = async (
  event: PreSignUpTriggerEvent,
  _: Context,
  callback: Callback
) => {
  console.log(event);

  const input: CognitoUser = {
    cognitoId: event.userName,
    firstName: event.request.userAttributes.given_name,
    lastName: event.request.userAttributes.family_name,
    email: event.request.userAttributes.email,
    userPoolId: event.userPoolId,
    phoneNumber: event.request.userAttributes.phone_number,
    dialingCode: event.request.userAttributes['custom:dialing_code'],
    countryCode: event.request.userAttributes['custom:country_code'],
  };

  const stateMachineArn = process.env.STATE_MACHINE_ARN;
  const stepfunctions = new StepFunctions();

  if (stateMachineArn) {
    // wait for the flow to finish, as the user must be in the group before he is logged in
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

  callback(null, event);
};
