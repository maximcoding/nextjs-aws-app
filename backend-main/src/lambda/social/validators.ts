import { SocialType } from '@utils/prisma';
import { z } from 'zod';

export const SocialData = z.object({
  pageToken: z.string().optional().nullable(),
  pageId: z.string().optional().nullable(),
  pageName: z.string().optional().nullable(),
  igUserId: z.string().optional().nullable(),
  fbUserId: z.string().optional().nullable(),
  avatarUrl: z.string().url().optional().nullable(),
});

export type SocialData = z.infer<typeof SocialData>;

export const Social = z.object({
  id: z.string().min(1),
  type: z.nativeEnum(SocialType),
  accessToken: z.string().min(1),
  socialData: SocialData.optional().nullable(),
});

export type Social = z.infer<typeof Social>;

export const SocialWithCreatedAt = Social.extend({ createdAt: z.date() });

export type SocialWithCreateAt = z.infer<typeof SocialWithCreatedAt>;

export const SocialContent = z.object({
  id: z.string().optional().nullable(),
  remoteId: z.string().min(1),
  image: z.string().optional().nullable(),
  video: z.string().optional().nullable(),
  message: z.string().optional().nullable(),
  link: z.string().min(1),
  createTime: z.coerce.date(),
  updateTime: z.coerce.date(),
  socialType: z.nativeEnum(SocialType),
  socialData: z
    .object({
      pageId: z.string().optional().nullable(),
      igUserId: z.string().optional().nullable(),
    })
    .optional(),
});

export type SocialContent = z.infer<typeof SocialContent>;

export const RatedSocialContent = SocialContent.extend({
  rating: z.number(),
});

export type RatedSocialContent = z.infer<typeof RatedSocialContent>;

export const SocialContentResponse = z.object({
  content: SocialContent.array(),
  fbNextUrl: z.string().optional(),
  igNextUrl: z.string().optional(),
});

export type SocialContentResponseType = z.infer<typeof SocialContentResponse>;

export const isSocialContentResponse = (
  payload: unknown
): payload is SocialContentResponseType =>
  SocialContentResponse.safeParse(payload).success;

export const AddFacebookToken = z.object({
  shortLivedAccessToken: z.string().min(1),
  appScopedUserId: z.string().min(1),
  userCognitoId: z.string().min(1),
  groupId: z.string().optional().nullable(),
});

export type AddFacebookToken = z.infer<typeof AddFacebookToken>;

export const AddInstagramToken = z.object({
  shortLivedAccessToken: z.string().min(1),
  appScopedUserId: z.string().min(1),
  userCognitoId: z.string().min(1),
  groupId: z.string().optional().nullable(),
});

export type AddInstagramToken = z.infer<typeof AddInstagramToken>;

export const GetFacebookPagePosts = z.object({
  pageId: z.string().min(1),
  pageAccessToken: z.string().min(1),
  url: z.string().optional(),
});

export type GetFacebookPagePosts = z.infer<typeof GetFacebookPagePosts>;

export const GetInstagramMedia = z.object({
  accessToken: z.string().min(1),
  igUserId: z.string().min(1),
  pageId: z.string().min(1),
  url: z.string().optional(),
});

export type GetInstagramMedia = z.infer<typeof GetInstagramMedia>;

export const GetStoredSocialContent = z.object({
  groupId: z.string().min(1),
  contentRemoteIds: z.array(z.string()).optional().nullable(),
});

export type GetStoredSocialContent = z.infer<typeof GetStoredSocialContent>;

export const SaveSocialContent = z.object({
  groupId: z.string().min(1),
  socialContent: z.array(SocialContent),
});

export type SaveSocialContent = z.infer<typeof SaveSocialContent>;

export const ConnectToFacebookBusiness = z.object({
  shortLivedAccessToken: z.string().min(1),
  userId: z.string().min(1),
});

export type ConnectToFacebookBusiness = z.infer<
  typeof ConnectToFacebookBusiness
>;

export const ConnectToInstagram = z.object({
  shortLivedAccessToken: z.string().min(1),
  userId: z.string().min(1),
});

export type ConnectToInstagram = z.infer<typeof ConnectToInstagram>;

export const GetSocialPages = z.object({
  groupId: z.string().min(1),
  socialId: z.string().min(1),
});

export type GetSocialPages = z.infer<typeof GetSocialPages>;

export const SocialPage = z.object({
  pageId: z.string().min(1),
  pageName: z.string().min(1),
  address: z
    .object({
      city: z.string().optional().nullable(),
      country: z.string().optional().nullable(),
      state: z.string().optional().nullable(),
      street: z.string().optional().nullable(),
    })
    .optional()
    .nullable(),
});

export type SocialPage = z.infer<typeof SocialPage>;

export const SocialPageList = z.array(SocialPage).nonempty();

export const GetSocial = z.object({
  groupId: z.string().min(1),
  socialId: z.string().min(1),
});

export type GetSocial = z.infer<typeof GetSocial>;

export const GetSocialContent = z.object({
  groupId: z.string().min(1),
  remoteIds: z.array(z.string().min(1)),
});

export type GetSocialContent = z.infer<typeof GetSocialContent>;

export const SetFacebookPage = z.object({
  groupId: z.string().min(1),
  socialId: z.string().min(1),
  pageId: z.string().min(1),
  customIntegration: z
    .boolean()
    .optional()
    .transform((val) => Boolean(val)),
});

export type SetFacebookPage = z.infer<typeof SetFacebookPage>;
