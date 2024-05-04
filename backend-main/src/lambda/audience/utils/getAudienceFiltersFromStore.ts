import { AudienceFilterType } from '@utils/prisma';
import { Store } from '../../store/validators';

export type AudienceFilter = {
  filterType: AudienceFilterType;
  filterValue: string;
};

const US_COUNTRY_CODE = 'us';

export const getAudienceFiltersFromStore = (store: Store): AudienceFilter[] => {
  if (store.address.country?.toLowerCase() === US_COUNTRY_CODE) {
    const state = store.address.state;

    if (state) {
      return [
        {
          filterType: AudienceFilterType.state,
          filterValue: state.toLowerCase(),
        },
      ];
    }

    return [];
  }
  const country = store.address.country;

  if (country) {
    return [
      {
        filterType: AudienceFilterType.country,
        filterValue: country.toLowerCase(),
      },
    ];
  }
  return [];
};
