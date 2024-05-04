import { ILocation } from '@/src/types/api';
import { useMemo, useState } from 'react';
import { useLoadScript } from '@react-google-maps/api';
import envProvider from '@/src/utils/envProvider';
import { getGeocode } from 'use-places-autocomplete';
import LoadingScreen from '@/src/components/loading-screen';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { PlacesAutocomplete } from '@/src/components/placesAutocomplete/placesAutocomplete';

type SearchLocationDialogProps = {
  setLocation: (location: ILocation) => void;
  location: ILocation | null;
};

export const SearchLocationDialog = ({ setLocation, location }: SearchLocationDialogProps) => {
  const libraries = useMemo(() => ['places'], []);
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: envProvider.googleMapsApiKey,
    libraries: libraries as any,
  });

  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const onConfirmClick = () => {
    setLocation({ ...location });
    setOpen(false);
  };

  const onCancelClick = () => {
    setLocation({});
    setOpen(false);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const onAddressSelect = (address: string) => {
    getGeocode({ address }).then((res: any) => {
      const details = res[0];
      const selectAddressPart = (type: any) =>
        details.address_components.find((addressComponent: any) =>
          addressComponent.types.includes(type)
        );
      const selectedCountry = selectAddressPart('country')?.short_name;
      const selectedState = selectAddressPart('administrative_area_level_1')?.short_name;

      const regexForLocality = /(?<=<span class="locality">).*?(?=<\/span>)/;

      const selectedCity =
        selectAddressPart('locality')?.short_name ??
        details?.adr_address?.match(regexForLocality)?.[0];

      let selectedStreet = selectAddressPart('route')?.short_name;
      const selectedStreetNumber = selectAddressPart('street_number')?.short_name;

      if (selectedStreet && selectedStreetNumber) {
        selectedStreet = `${selectedStreet} ${selectedStreetNumber}`;
      }
      setLocation({
        country: selectedCountry,
        state: selectedState,
        city: selectedCity,
        street: selectedStreet,
      });
    });
  };

  if (!isLoaded) {
    return <LoadingScreen />;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <Button
        onClick={handleClickOpen}
        variant="contained"
        sx={{ py: 1.5, width: { xs: '100%', sm: '100%', md: '37%' } }}
      >
        Select Store Location
      </Button>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        sx={{ textAlign: 'center' }}
      >
        <DialogTitle mt={3}>Select Store Location</DialogTitle>
        <DialogContent>
          <PlacesAutocomplete onAddressSelect={onAddressSelect} />
        </DialogContent>
        <DialogActions
          sx={{
            py: 2,
            px: 3,
            display: 'unset',
          }}
        >
          <Box maxWidth="lg">
            <Button fullWidth onClick={onConfirmClick} variant="contained">
              Confirm
            </Button>
          </Box>
          <Box>
            <Button fullWidth onClick={onCancelClick} color="inherit">
              Cancel
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
