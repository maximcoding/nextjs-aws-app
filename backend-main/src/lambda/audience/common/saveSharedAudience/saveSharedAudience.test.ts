import {
  AudienceFilterType,
  AudienceIntegrationType,
  PrismaClient,
  getClient,
} from '@utils/prisma';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';
import { handler as saveSharedAudience, SaveSharedAudienceEvent } from './';

describe('saveShareAudience', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(() => jest.resetAllMocks());

  afterAll(() => prisma.$disconnect());

  it('should return created audience', async () => {
    // given
    const event = {
      arguments: {
        audience: {
          name: 'Audience for FL',
          integrations: [
            { type: AudienceIntegrationType.facebook, remoteId: 'remote-id' },
          ],
        },
        filterValue: 'FL',
        filterType: AudienceFilterType.state,
      },
    };

    // when
    const result = await saveSharedAudience(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        name: 'Audience for FL',
        filterValue: 'FL',
        filterType: 'state',
      })
    );
  });

  it('should throw a validation error, when audience is missing', async () => {
    // given
    const event = {
      arguments: {
        filterValue: 'FL',
        filterType: AudienceFilterType.state,
      },
    };

    // when
    await saveSharedAudience(
      event as SaveSharedAudienceEvent,
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw an error, when filterType is missing', async () => {
    // given
    const event = {
      arguments: {
        audience: {
          name: 'Audience for FL',
          integrations: [
            { type: AudienceIntegrationType.facebook, remoteId: 'remote-id' },
          ],
        },
        filterValue: 'FL',
      },
    };

    // when
    await saveSharedAudience(
      event as SaveSharedAudienceEvent,
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'Shared audience is missing a filter type'
        ),
      }),
      expect.anything()
    );
  });

  it('should throw an error, when filterValue is missing', async () => {
    // given
    const event = {
      arguments: {
        audience: {
          name: 'Audience for FL',
          integrations: [
            { type: AudienceIntegrationType.facebook, remoteId: 'remote-id' },
          ],
        },
        filterType: AudienceFilterType.state,
      },
    };

    // when
    await saveSharedAudience(
      event as SaveSharedAudienceEvent,
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Shared audience is missing a filter'),
      }),
      expect.anything()
    );
  });
});
