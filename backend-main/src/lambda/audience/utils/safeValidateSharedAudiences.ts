import { ZodError } from 'zod';
import { SharedAudience, StoreAudience } from '../validators';

export const safeValidateSharedAudiences = (
  sharedAudiences: SharedAudience[]
) => {
  return sharedAudiences.reduce(
    (acc, audience) => {
      const parseResult = SharedAudience.safeParse(audience);
      if (parseResult.success) {
        return { ...acc, parsed: [...acc.parsed, parseResult.data] };
      }
      return { ...acc, errors: [...acc.errors, parseResult.error] };
    },
    { parsed: [] as SharedAudience[], errors: [] as ZodError[] }
  );
};

export const safeValidateStoreAudiences = (storeAudiences: StoreAudience[]) => {
  return storeAudiences.reduce(
    (acc, audience) => {
      const parseResult = StoreAudience.safeParse(audience);
      if (parseResult.success) {
        return { ...acc, parsed: [...acc.parsed, parseResult.data] };
      }
      return { ...acc, errors: [...acc.errors, parseResult.error] };
    },
    { parsed: [] as StoreAudience[], errors: [] as ZodError[] }
  );
};
