export type GetUserPayload = {
  id: string;
  ognitoId: string;
  firstName: string;
  lastName: string;
  email: string;
  userPoolId: string;
  phoneNumber?: string;
  dialingCode?: string;
};

export type UpdateUser = {
  givenName?: string;
  familyName?: string;
  termsAccepted?: boolean;
};
