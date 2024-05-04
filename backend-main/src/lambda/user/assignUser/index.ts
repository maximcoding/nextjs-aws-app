import { Callback, Context } from 'aws-lambda';
import aws from 'aws-sdk';
import { CognitoUser } from '../validators';

export const handler = async (
  event: { input: CognitoUser },
  _context: Context,
  callback: Callback
) => {
  try {
    console.log(event, _context);
    const cognitoIdp = new aws.CognitoIdentityServiceProvider();
    await cognitoIdp
      .adminAddUserToGroup({
        GroupName: 'user',
        UserPoolId: event.input.userPoolId,
        Username: event.input.cognitoId,
      })
      .promise();

    return callback(null, event);
  } catch (error) {
    return callback(error, event);
  }
};
