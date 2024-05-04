import { Context } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';
import { handler as getGroupsBy } from '.';
import ObjectID from 'bson-objectid';

describe('getGroupsBy', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();
  });

  beforeEach(async () => {
    jest.restoreAllMocks();
  });

  describe('pageId', () => {
    it('should return group containing given pageId', async () => {
      // given
      const pageId = `page-id-${Math.random()}`;
      const group = await prisma.group.create({
        data: {
          ownerId: new ObjectID().toHexString(),
          socials: [
            {
              id: new ObjectID().toHexString(),
              accessToken: `access-token-${Math.random()}`,
              type: 'facebook',
              socialData: {
                pageId,
              },
            },
          ],
        },
      });

      const event = {
        arguments: {
          pageId,
        },
      };

      // when
      const groups = await getGroupsBy(event, context, callback, prisma);

      // then
      expect(groups?.length).toEqual(1);
      expect(groups).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: group.id,
          }),
        ])
      );
    });

    it('should return empty array, if no group with given pageId was found', async () => {
      // given
      const pageId = 'missing-page-id';
      const event = {
        arguments: {
          pageId,
        },
      };

      // when
      const groups = await getGroupsBy(event, context, callback, prisma);

      // then
      expect(groups).toEqual([]);
    });

    it('should return multiple groups that contain given pageId', async () => {
      // given
      const pageId = `page-id-${Math.random()}`;
      const differentPageId = `page-id-${Math.random()}`;
      const event = {
        arguments: {
          pageId,
        },
      };

      const matchingGroup1 = await prisma.group.create({
        data: {
          ownerId: new ObjectID().toHexString(),
          socials: [
            {
              id: new ObjectID().toHexString(),
              accessToken: `access-token-${Math.random()}`,
              type: 'facebook',
              socialData: {
                fbUserId: 'whatever',
                pageId,
              },
            },
          ],
        },
      });
      const matchingGroup2 = await prisma.group.create({
        data: {
          ownerId: new ObjectID().toHexString(),
          socials: [
            {
              id: new ObjectID().toHexString(),
              accessToken: `access-token-${Math.random()}`,
              type: 'facebook',
              socialData: {
                fbUserId: 'whatever',
                pageId,
              },
            },
          ],
        },
      });

      await prisma.group.create({
        data: {
          ownerId: new ObjectID().toHexString(),
          socials: [
            {
              id: new ObjectID().toHexString(),
              accessToken: `access-token-${Math.random()}`,
              type: 'facebook',
              socialData: {
                fbUserId: 'whatever',
                pageId: differentPageId,
              },
            },
          ],
        },
      });

      // when
      const groups = await getGroupsBy(event, context, callback, prisma);

      // then
      expect(groups?.length).toEqual(2);
      expect(groups).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: matchingGroup1.id,
          }),
          expect.objectContaining({
            id: matchingGroup2.id,
          }),
        ])
      );
    });
  });
});
