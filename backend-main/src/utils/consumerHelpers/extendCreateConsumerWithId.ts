import { Consumer, CreateConsumer, CreateConsumerWithId } from './types';

export default (
  consumer: Consumer,
  createConsumers: Array<CreateConsumer>
): CreateConsumerWithId | null => {
  const relatedCreateConsumer = createConsumers.find(
    ({ email, phoneNumber }) => {
      const emailMatches =
        email || consumer.email ? email === consumer.email : true;
      const phoneNumberMatches =
        phoneNumber || consumer.phoneNumber
          ? phoneNumber === consumer.phoneNumber && !consumer.unspecified
          : true;

      return !consumer.unspecified && emailMatches && phoneNumberMatches;
    }
  );

  const relatedUnspecifiedCreateConsumer = createConsumers.find(
    ({ firstName, lastName }) => {
      const firstNameMatches =
        firstName || consumer.firstName
          ? firstName === consumer.firstName
          : true;
      const lastNameMatches =
        lastName || consumer.lastName ? lastName === consumer.lastName : true;

      return consumer.unspecified && firstNameMatches && lastNameMatches;
    }
  );

  if (!relatedCreateConsumer && !relatedUnspecifiedCreateConsumer) {
    return null;
  }

  const relatedConsumer =
    relatedCreateConsumer || relatedUnspecifiedCreateConsumer;

  return {
    id: consumer.id,
    email: consumer.email || undefined,
    phoneNumber: consumer.phoneNumber || undefined,
    firstName: consumer.firstName || undefined,
    lastName: consumer.lastName || undefined,
    remoteId: relatedConsumer?.remoteId,
    posData: relatedConsumer?.posData as Record<string, string>,
    posType: relatedConsumer?.posType,
  };
};
