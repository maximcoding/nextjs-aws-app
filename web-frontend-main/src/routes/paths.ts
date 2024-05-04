// ----------------------------------------------------------------------

import { NextRouter } from 'next/router';

export const ROOTS_AUTH = '/auth';
export const ROOTS_DASHBOARD = '/dashboard';

function path(root: string, sublink: string) {
  return `${root}${sublink}`;
}

/* TODO mode to AppRouteProvider */
export class AppRouteUtils {
  private static protectedUrls = [ROOTS_DASHBOARD];

  public static isAuthenticatedRoute(router: NextRouter): boolean {
    return AppRouteUtils.protectedUrls.some((protectedUrl) => {
      return router.pathname?.includes(protectedUrl);
    });
  }
}

export const PATH_AUTH = {
  root: ROOTS_AUTH,
  login: path(ROOTS_AUTH, '/login'),
  register: path(ROOTS_AUTH, '/register'),
  terms: path(ROOTS_AUTH, '/terms'),
  loginUnprotected: path(ROOTS_AUTH, '/login-unprotected'),
  registerUnprotected: path(ROOTS_AUTH, '/register-unprotected'),
  verify: path(ROOTS_AUTH, '/verify'),
  resetPassword: path(ROOTS_AUTH, '/reset-password'),
  newPassword: path(ROOTS_AUTH, '/new-password'),
};

export const PATH_PAGE = {
  comingSoon: '/coming-soon',
  maintenance: '/maintenance',
  pricing: '/pricing',
  payment: '/payment',
  about: '/about-us',
  contact: '/contact-us',
  faqs: '/faqs',
  page403: '/403',
  page404: '/404',
  page500: '/500',
  components: '/components',
};

const CREATE_CAMPAIGN_PATH = path(ROOTS_DASHBOARD, '/create-campaign');

export const PATH_DASHBOARD = {
  root: ROOTS_DASHBOARD,
  createCampaign: {
    loginSocial: path(CREATE_CAMPAIGN_PATH, `/loginSocial`),
    selectSocialBusinessPage: path(CREATE_CAMPAIGN_PATH, `/socialsDetails`),
    selectSocialBusinessPosts: path(CREATE_CAMPAIGN_PATH, `/selectPosts`),
    connectStoreManually: path(CREATE_CAMPAIGN_PATH, `/manualconnect`),
    selectStorePOS: path(CREATE_CAMPAIGN_PATH, `/connectPOS`),
    uploadContactList: path(CREATE_CAMPAIGN_PATH, `/uploadfile`),
    launchCampaign: path(CREATE_CAMPAIGN_PATH, `/launchCampaign`),
  },
  campaigns: path(ROOTS_DASHBOARD, '/campaigns'),
  conversions: path(ROOTS_DASHBOARD, '/conversions'),
  newsLetters: path(ROOTS_DASHBOARD, '/newsletters'),
  facebookLogin: path(ROOTS_DASHBOARD, '/facebook-login'),
  general: {
    app: path(ROOTS_DASHBOARD, '/app'),
  },

  user: {
    root: path(ROOTS_DASHBOARD, '/groups'),
    new: path(ROOTS_DASHBOARD, '/groups/new'),
    list: path(ROOTS_DASHBOARD, '/groups/list'),
    cards: path(ROOTS_DASHBOARD, '/groups/cards'),
    profile: path(ROOTS_DASHBOARD, '/groups/settings'),
    account: path(ROOTS_DASHBOARD, '/groups/account'),
    edit: (name: string) => path(ROOTS_DASHBOARD, `/groups/${name}/edit`),
    demoEdit: path(ROOTS_DASHBOARD, `/groups/reece-chung/edit`),
  },

  invoice: {
    root: path(ROOTS_DASHBOARD, '/invoice'),
    list: path(ROOTS_DASHBOARD, '/invoice/list'),
    new: path(ROOTS_DASHBOARD, '/invoice/new'),
    view: (id: string) => path(ROOTS_DASHBOARD, `/invoice/${id}`),
    edit: (id: string) => path(ROOTS_DASHBOARD, `/invoice/${id}/edit`),
    demoEdit: path(ROOTS_DASHBOARD, '/invoice/e99f09a7-dd88-49d5-b1c8-1daf80c2d7b1/edit'),
    demoView: path(ROOTS_DASHBOARD, '/invoice/e99f09a7-dd88-49d5-b1c8-1daf80c2d7b5'),
  },
  blog: {
    root: path(ROOTS_DASHBOARD, '/blog'),
    posts: path(ROOTS_DASHBOARD, '/blog/posts'),
    new: path(ROOTS_DASHBOARD, '/blog/new'),
    view: (title: string) => path(ROOTS_DASHBOARD, `/blog/post/${title}`),
    demoView: path(ROOTS_DASHBOARD, '/blog/post/apply-these-7-secret-techniques-to-improve-event'),
  },
};

export const PATH_DOCS = {
  root: 'https://docs.minimals.cc',
  changelog: 'https://docs.minimals.cc/changelog',
};

export const PATH_ZONE_ON_STORE = 'https://mui.com/store/items/zone-landing-page/';

export const PATH_MINIMAL_ON_STORE = 'https://mui.com/store/items/minimal-dashboard/';

export const PATH_FREE_VERSION = 'https://mui.com/store/items/minimal-dashboard-free/';

export const PATH_FIGMA_PREVIEW =
  'https://www.figma.com/file/rWMDOkMZYw2VpTdNuBBCvN/%5BPreview%5D-Minimal-Web.26.11.22?node-id=0%3A1&t=ya2mDFiuhTXXLLF1-1';
