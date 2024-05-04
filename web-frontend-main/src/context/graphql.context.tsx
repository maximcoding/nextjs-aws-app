import { createContext, useContext } from 'react';

export type SocialContextType = {
  errors: any;
};

export const GraphqlContext = createContext<SocialContextType | undefined>(undefined);
