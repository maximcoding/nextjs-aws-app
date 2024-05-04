import { PrismaClient } from '@prisma/client';

interface SoftDeleteMiddlewareConfig {
  collections: string[];
}

/**
 * Middleware that will prevent users from fetching deleted resource. We are not preventing prisma client from actually removing the data from collections!
 * Mind the fact that you can still remove/edit it. We decided to not everwrite update actions, as they are changing the results of query (update changes to updateMany, see article from the source)
 *
 * src: https://www.prisma.io/docs/concepts/components/prisma-client/middleware/soft-delete-middleware#step-3-optionally-prevent-readupdate-of-soft-deleted-records
 *
 * @param prismaClient
 * @param config
 */
const setupSoftDeleteMiddleware = (
  prismaClient: PrismaClient,
  config: SoftDeleteMiddlewareConfig
) => {
  const affectedCollections = config.collections || [];

  prismaClient.$use(async (params, next) => {
    // Query is not targeting affected collections. Skip
    if (!params.model || !affectedCollections.includes(params.model)) {
      return next(params);
    }

    // DELETE
    if (params.action === 'delete') {
      // Delete queries
      // Change action to an update
      params.action = 'update';
      params.args['data'] = { deleted: true };
    }
    if (params.action == 'deleteMany') {
      // Delete many queries
      params.action = 'updateMany';
      if (params.args === undefined) {
        params.args = {};
      }
      if (params.args.data !== undefined) {
        params.args.data['deleted'] = true;
      } else {
        params.args['data'] = { deleted: true };
      }
    }

    // READ
    if (params.action === 'findUnique' || params.action === 'findFirst') {
      // Change to findFirst - you cannot filter
      // by anything except ID / unique with findUnique
      params.action = 'findFirst';
      // Add 'deleted' filter
      // ID filter maintained
      params.args.where = {
        ...params.args.where,
        deleted: false,
      };
    }
    if (params.action === 'findMany') {
      // Find many queries
      if (params.args.where) {
        if (params.args.where.deleted === undefined) {
          // Exclude deleted records if they have not been explicitly requested
          params.args.where = {
            ...params.args.where,
            deleted: false,
          };
        }
      } else {
        params.args['where'] = {
          deleted: false,
        };
      }
    }
    return next(params);
  });
};

export default setupSoftDeleteMiddleware;
