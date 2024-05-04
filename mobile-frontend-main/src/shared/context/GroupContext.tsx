import React, { createContext, useContext, useState } from 'react';

import { Group } from '../../types/api';
import ApiError from '../../utils/api/apiError';
import { GroupApi } from '../../utils/api/group';

type UpdateGroup = { id: string; avatarUrl?: string; businessName?: string };

interface GroupState {
  isFetching: boolean;
  isError: boolean;
  error: ApiError | Error | null | unknown;
  updateGroup: (
    group: UpdateGroup,
    callback?: () => void
  ) => Promise<Group | null>;
  deleteGroup: (id: string, callback?: () => void) => Promise<Group | null>;
  clearError: () => void;
}

interface GroupProivderProps {
  children: React.ReactNode;
}

const GroupContext = createContext<GroupState | undefined>(undefined);

const GroupProvider = ({ children }: GroupProivderProps) => {
  const [isFetching, setIsFetching] = useState(false);
  const [isError, setIsError] = useState(false);
  const [error, setError] = useState<ApiError | Error | null | unknown>(null);

  const updateGroup: GroupState['updateGroup'] = async (group, callback) => {
    try {
      setIsFetching(true);

      const result = await GroupApi.updateGroup(group);

      setIsFetching(false);

      callback?.();
      return result ?? null;
    } catch (catchedError) {
      setIsFetching(false);

      setIsError(true);
      setError(catchedError);

      return null;
    }
  };

  const deleteGroup: GroupState['deleteGroup'] = async (id, callback) => {
    try {
      setIsFetching(true);

      const result = await GroupApi.deleteGroup(id);

      setIsFetching(false);
      callback?.();
      return result ?? null;
    } catch (catchedError) {
      setIsFetching(false);

      setIsError(true);
      setError(catchedError);

      return null;
    }
  };

  const clearError = () => setError(null);

  return (
    <GroupContext.Provider
      value={{
        isFetching,
        isError,
        error,
        updateGroup,
        deleteGroup,
        clearError,
      }}
    >
      {children}
    </GroupContext.Provider>
  );
};

const useGroup = () => {
  const context = useContext(GroupContext);

  if (context === undefined) {
    throw new Error('useGroup must be used within a GroupProvider');
  }

  return context;
};

export { GroupProvider, useGroup };
