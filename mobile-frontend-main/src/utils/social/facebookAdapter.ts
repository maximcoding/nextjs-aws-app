import { AccessToken, LoginManager } from 'react-native-fbsdk-next';

import { FacebookAdapter } from '../../types/social';

const FACEBOOK_LOGIN_PERMISSIONS = [
  'pages_read_engagement',
  'pages_read_user_content',
  'ads_management',
  'business_management',
];
const INSTAGRAM_LOGIN_PERMISSIONS = ['instagram_basic', 'pages_show_list'];

const loginAction = async (permissions: Array<string>) => {
  await LoginManager.logOut();
  const loginResult = await LoginManager.logInWithPermissions(permissions);

  if (loginResult.isCancelled) {
    return;
  }

  const accessTokenResult = await AccessToken.getCurrentAccessToken();

  if (!accessTokenResult?.accessToken || !accessTokenResult?.userID) {
    throw new Error('Cannot receive userID or access token');
  }

  return {
    accessToken: accessTokenResult.accessToken,
    userId: accessTokenResult.userID,
  };
};

const facebookAdapter: FacebookAdapter = {
  connectFacebook: () => loginAction(FACEBOOK_LOGIN_PERMISSIONS),
  connectInstagram: () => loginAction(INSTAGRAM_LOGIN_PERMISSIONS),
};

export default facebookAdapter;
