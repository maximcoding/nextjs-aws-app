import { useEffect, useState } from 'react';

import { PosConfig } from '../../types/api';
import api from '../../utils/api/api';

interface UsePosConfigProps {
  countryCode: string | null;
}

const usePosConfig = ({ countryCode }: UsePosConfigProps) => {
  const [posConfig, setPosConfig] = useState<Array<PosConfig>>([]);
  const [isLoading, setIsLoadingConfig] = useState<boolean>(false);
  const [apiError, setApiError] = useState<Error | null | unknown>(null);

  useEffect(() => {
    const fetchPosConfig = async () => {
      if (!countryCode) {
        return;
      }
      setIsLoadingConfig(true);
      try {
        const result = await api.getPosConfig(countryCode || '');

        setPosConfig(result);
      } catch (error) {
        setApiError(error);
      } finally {
        setIsLoadingConfig(false);
      }
    };

    if (!posConfig.length) {
      fetchPosConfig();
    }
  }, [posConfig.length, countryCode]);

  return {
    posConfig,
    setPosConfig,
    isLoading,
    apiError,
  };
};

export default usePosConfig;
