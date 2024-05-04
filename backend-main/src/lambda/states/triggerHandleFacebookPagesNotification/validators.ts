import { z } from 'zod';

export const PageFeedAction = z.union([
  z.literal('add'),
  z.literal('block'),
  z.literal('edit'),
  z.literal('edited'),
  z.literal('delete'),
  z.literal('follow'),
  z.literal('hide'),
  z.literal('mute'),
  z.literal('remove'),
  z.literal('unblock'),
  z.literal('unhide'),
  z.literal('update'),
]);

export type PageFeedAction = z.infer<typeof PageFeedAction>;

/**
 * Source:
 * https://developers.facebook.com/docs/pages/webhooks/
 * 
 * Example:
 * {
    entry: [
      {
        changes: [
          {
            field: 'feed',
            value: {
              from: {
                id: '{user-id}',
                name: 'Cinderella Hoover',
              },
              item: 'post',
              post_id: '{page-post-id}',
              verb: 'add',
              created_time: 1520544814,
              is_hidden: false,
              message: "It's Thursday and I want to eat cake.",
            },
          },
        ],
        id: '{page-id}',
        time: 1520544816,
      },
    ],
    object: 'page',
  },
 */

export const FacebookPageFeedEvent = z.object({
  object: z.literal('page'),
  entry: z
    .array(
      z.object({
        id: z.string(),
        time: z.number(),
        changes: z
          .array(
            z.object({
              field: z.literal('feed'),
              value: z.object({
                created_time: z.number(),
                from: z.object({
                  name: z.string(),
                  id: z.string(),
                }),

                verb: PageFeedAction,
              }),
            })
          )
          .min(1),
      })
    )
    .min(1),
});

export type FacebookPageFeedEvent = z.infer<typeof FacebookPageFeedEvent>;
