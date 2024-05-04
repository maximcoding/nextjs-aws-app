import { createContext, useContext } from 'react';
import { SocialContextType } from '@/src/context/graphql.context';

const GraphqlContext = createContext<SocialContextType | undefined>(undefined);

export const useGraphqlContext = () => {
  const context = useContext(GraphqlContext);
  if (context === undefined) {
    throw new Error('useGraphqlContext must be used within a GraphqlContext');
  }
  return context;
};
