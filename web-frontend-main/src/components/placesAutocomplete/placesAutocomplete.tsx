import usePlacesAutocomplete from 'use-places-autocomplete';
import { Box, MenuItem, Stack, TextField } from '@mui/material';

type PlacesAutoCompleteProps = {
  onAddressSelect?: (address: string) => void;
};

export const PlacesAutocomplete = ({ onAddressSelect }: PlacesAutoCompleteProps) => {
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {}, // componentRestrictions: { country: 'us' }
    debounce: 300,
    cache: 86400,
  });

  const handleSelect = ({ description }: any) => {
    setValue(description, false);
    clearSuggestions();
    if (onAddressSelect) {
      onAddressSelect(description);
    }
  };

  const renderSuggestions = () => {
    return data.map((suggestion) => {
      const {
        place_id,
        structured_formatting: { main_text, secondary_text },
        description,
      } = suggestion;

      return (
        <MenuItem key={place_id} onClick={() => handleSelect(suggestion)}>
          <Box sx={{ textAlign: 'left', typography: 'subtitle2', paddingRight: '5px' }}>
            {main_text}
          </Box>
          <Box sx={{ textAlign: 'center', typography: 'body1' }}> {secondary_text}</Box>
        </MenuItem>
      );
    });
  };

  return (
    <Stack>
      <TextField
        value={value}
        disabled={!ready}
        onChange={(e) => setValue(e.target.value)}
        placeholder="123 Stariway To Heaven.."
      />
      {status === 'OK' && <ul>{renderSuggestions()}</ul>}
    </Stack>
  );
};
