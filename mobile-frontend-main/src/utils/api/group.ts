import { GraphQLQuery } from '@aws-amplify/api';
import { GRAPHQL_AUTH_MODE } from '@aws-amplify/api-graphql';
import { API } from 'aws-amplify';
import { ZodError } from 'zod';

import { Group } from '../../types/api';
import ApiError from './apiError';

export class GroupApi {
  static async updateGroup({
    id,
    avatarUrl,
    businessName,
  }: Group): Promise<Group | undefined> {
    try {
      const { data } = await API.graphql<GraphQLQuery<{ updatedGroup: Group }>>(
        {
          query: `
            mutation UpdateGroup($group: UpdateGroup!, $id: ID!){
              updateGroup(update: $group, id: $id){
                avatarUrl
                businessName
                id
                socials {
                  createdAt
                  id
                  type
                  socialData {
                      pageId
                      pageName
                  }
                }
              }
            }`,
          variables: {
            group: { avatarUrl, businessName },
            id,
          },
          authMode: GRAPHQL_AUTH_MODE.AMAZON_COGNITO_USER_POOLS,
        }
      );
      return data?.updatedGroup;
    } catch (error) {
      if ((error as ZodError).errors) {
        throw new Error('ZOD ERROR');
      }
      throw new ApiError('Cannot update group', error);
    }
  }

  static async deleteGroup(id: string): Promise<Group | undefined> {
    try {
      const { data } = await API.graphql<GraphQLQuery<{ deletedGroup: Group }>>(
        {
          query: `
            mutation DeleteGroup($id: ID!){
              deleteGroup(id: $id){
                avatarUrl
                businessName
                id
                socials {
                  createdAt
                  id
                  type
                  socialData {
                      pageId
                      pageName
                  }
                }
              }
            }`,
          variables: {
            id,
          },
          authMode: GRAPHQL_AUTH_MODE.AMAZON_COGNITO_USER_POOLS,
        }
      );

      return data?.deletedGroup;
    } catch (error) {
      if ((error as ZodError).errors) {
        throw new ApiError('RUNNING_CAMPAIGN', error);
      }
      throw new ApiError('Cannot delete group', error);
    }
  }
}
