import { StepFunctions } from 'aws-sdk';
import _flatten from 'lodash/flatten';
import _uniq from 'lodash/uniq';
import { getUtils } from '/opt/nodejs/cryptoUtils';
import { FacebookPageFeedEvent, PageFeedAction } from './validators';

const ACCEPTED_ACTIONS: PageFeedAction[] = ['add', 'delete', 'remove'];

const validateFacebookNotification = async (payload: string, hash: string) => {
  const cryptoUtil = await getUtils();
  const facebookHash = hash.replace('sha256=', '');
  const calculatedHash = cryptoUtil.createFacebookHash(payload);
  return calculatedHash === facebookHash;
};

export const getAffectedPages = (notification: FacebookPageFeedEvent) => {
  const entriesToUpdate = notification.entry.map((entry) =>
    entry.changes
      .map((change) =>
        ACCEPTED_ACTIONS.includes(change.value.verb)
          ? change.value.from.id
          : null
      )
      .filter((affectedPage) => !!affectedPage)
  );

  return _uniq(
    _flatten(entriesToUpdate).filter((pageId): pageId is string => !!pageId)
  );
};

interface FacebookNotificationRequestEvent {
  headers?: Record<string, string>;
  body?: string;
}

export const handler = async (event: FacebookNotificationRequestEvent) => {
  console.log(event);
  try {
    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN!');
    }

    const hash = event?.headers?.['X-Hub-Signature-256'];

    if (!hash) {
      throw new Error('Missing `hash` header');
    }

    if (!event.body) {
      throw new Error('Missing `body` field');
    }

    const isValidRequest = await validateFacebookNotification(event.body, hash);

    if (!isValidRequest) {
      throw new Error('Invalid hash detected');
    }

    const notification = FacebookPageFeedEvent.parse(JSON.parse(event.body));

    const affectedPages = getAffectedPages(notification);

    if (affectedPages.length <= 0) {
      console.log('No affected pages detected. Skipped');
      return {
        statusCode: 200,
      };
    }

    const stepFunctions = new StepFunctions();

    await Promise.all(
      affectedPages.map((pageId) =>
        stepFunctions
          .startExecution({
            stateMachineArn,
            input: JSON.stringify({
              input: { pageId },
              originalEvent: event,
            }),
          })
          .promise()
      )
    );
  } catch (error) {
    console.log('Failed to handle FB notification: ', error);
  }

  // Returning statusCode 200 always. Facebook restricts access to endpoints if they return errors too often.
  return {
    statusCode: 200,
  };
};
