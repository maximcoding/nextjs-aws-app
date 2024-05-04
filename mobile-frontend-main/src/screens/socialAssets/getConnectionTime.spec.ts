import { UserProfile } from '../../shared/context/UserProfileContext';
import { SocialType } from '../../types/api';
import { getConnectionCreationTime } from './getConnectionTime';

describe('getConnectionCreationTime', () => {
  const userProfileWithNoGroups: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'johndoe@example.com',
    phoneNumber: '555-555-5555',
    termsAccepted: true,
    stripeId: 'stripe_123',
    groups: [],
    paymentMethods: [],
    countryCode: 'PL',
  };

  const userProfileWithGroupsWithoutType: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'johndoe@example.com',
    phoneNumber: '555-555-5555',
    termsAccepted: true,
    stripeId: 'stripe_123',
    countryCode: 'PL',
    groups: [
      {
        id: 'group_1',
        businessName: 'Business 1',
        socials: [
          {
            id: 'social_1',
            type: SocialType.Facebook,
            socialData: {
              pageId: '12345',
              pageName: 'Business 1 FB',
            },
            createdAt: '2021-01-01',
          },
        ],
      },
    ],
    paymentMethods: [],
  };

  const userProfileWithOneGroupAndCreatedAt: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'johndoe@example.com',
    phoneNumber: '555-555-5555',
    termsAccepted: true,
    stripeId: 'stripe_123',
    countryCode: 'PL',
    groups: [
      {
        id: 'group_1',
        businessName: 'Business 1',
        socials: [
          {
            id: 'social_1',
            type: SocialType.Facebook,
            socialData: {
              pageId: '12345',
              pageName: 'Business 1 Facebook',
            },
            createdAt: '2021-01-01',
          },
        ],
      },
    ],
    paymentMethods: [],
  };

  const userProfileWithMultipleGroupsWithMultipleCreatedAt: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'johndoe@example.com',
    phoneNumber: '555-555-5555',
    termsAccepted: true,
    stripeId: 'stripe_123',
    countryCode: 'PL',
    groups: [
      {
        id: 'group_1',
        businessName: 'Business 1',
        socials: [
          {
            id: 'social_1',
            type: SocialType.Instagram,
            socialData: {
              pageId: '12345',
              pageName: 'Business 1 Instagram',
            },
            createdAt: '2021-01-01',
          },
          {
            id: 'social_2',
            type: SocialType.Facebook,
            socialData: {
              pageId: '12345',
              pageName: 'Business 1 Facebook',
            },
            createdAt: '2021-01-01',
          },
        ],
      },
      {
        id: 'group_2',
        businessName: 'Business 2',
        socials: [
          {
            id: 'social_3',
            type: SocialType.Facebook,
            socialData: {
              pageId: '67890',
              pageName: 'Business 2 Facebook',
            },
            createdAt: '2021-01-02',
          },
          {
            id: 'social_4',
            type: SocialType.Instagram,
            socialData: {
              pageId: '67890',
              pageName: 'Business 2 Instagram',
            },
            createdAt: '2021-01-03',
          },
        ],
      },
    ],
    paymentMethods: [],
  };

  it('should return null when user profile has no groups', () => {
    const result = getConnectionCreationTime(
      userProfileWithNoGroups,
      SocialType.Facebook
    );
    expect(result).toBeNull();
  });

  it('should return null when user profile has groups without specified type', () => {
    const result = getConnectionCreationTime(
      userProfileWithGroupsWithoutType,
      SocialType.Instagram
    );
    expect(result).toBeNull();
  });

  it('should return expected date string when user profile has groups with specified type and createdAt property', () => {
    const result = getConnectionCreationTime(
      userProfileWithOneGroupAndCreatedAt,
      SocialType.Facebook
    );
    expect(result).toEqual('Jan 1 2021');
  });

  it('should return expected date string when user profile has multiple groups and multiple createdAt properties', () => {
    const result = getConnectionCreationTime(
      userProfileWithMultipleGroupsWithMultipleCreatedAt,
      SocialType.Instagram
    );
    expect(result).toEqual('Jan 1 2021');
  });
});
