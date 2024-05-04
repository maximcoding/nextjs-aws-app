import {
  User as DBUser,
  Group as DBGroup,
  Store as DBStore,
} from '@utils/prisma';
import { User, UserWithGroups } from './validators';
import { fromDBStoreToStoreDTO } from '../store/mappers';

export const fromDBUserToUser = (user: DBUser): User => ({
  cognitoId: user.cognitoId,
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phoneNumber: user.phoneNumber,
  dialingCode: user.dialingCode,
  stripeId: user.stripeId,
  termsAccepted: user.termsAccepted,
});

export const fromDBUserToUserWithGroups = (
  user: DBUser & { groups: Array<DBGroup & { stores: DBStore[] }> }
): UserWithGroups => ({
  cognitoId: user.cognitoId,
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phoneNumber: user.phoneNumber,
  dialingCode: user.dialingCode,
  stripeId: user.stripeId,
  termsAccepted: user.termsAccepted,
  groups: user.groups.map((group) => ({
    ...group,
    stores: group.stores.map(fromDBStoreToStoreDTO),
  })),
  countryCode: user.countryCode,
});
