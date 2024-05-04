import { CreateUserWithoutStatusSchema, UserStatus } from '../validators';
import telemetry from '../utils';
import { UserWithGroups } from '../../user/validators';

export const handler = async (event: {
  arguments: { user: UserWithGroups };
}) => {
  const { email, firstName, id, lastName, phoneNumber } =
    CreateUserWithoutStatusSchema.parse(event.arguments.user);

  await telemetry.createUser({
    email,
    firstName,
    id,
    lastName,
    status: UserStatus.EMAIL_VERIFIED,
    phoneNumber,
  });
};
