import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import * as React from 'react';
import { fCurrency } from '@/src/utils/formatNumber';
import { Group, IPaymentMethod, IStore } from '@/src/types/api';

interface DialogProps {
  title: string;
  open: boolean;
  onClose: () => any;
  cancelButton: {
    title: string;
    onClickCallback: (param?: any) => any;
  };
  applyButton: {
    loading: boolean;
    disabled: boolean;
    title: string;
    onClickCallback: (param?: any) => any;
  };
  contentProps: ContentProps;
}

const ConfirmCampaignDialog = ({
  title,
  open,
  onClose,
  cancelButton,
  applyButton,
  contentProps,
}: DialogProps) => {
  return (
    <Dialog maxWidth="xs" open={open} fullWidth onClose={onClose}>
      <DialogTitle textAlign="center">
        <Typography variant="h6" paragraph>
          {title}
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ my: 1 }}>
        <ConfirmCampaignDialogContent {...contentProps} />
      </DialogContent>
      <DialogActions sx={{ py: 2, px: 3 }}>
        <Button variant="outlined" color="inherit" onClick={cancelButton.onClickCallback}>
          {cancelButton.title}
        </Button>
        <LoadingButton
          loading={applyButton.loading}
          type="submit"
          variant="contained"
          disabled={applyButton.disabled}
          onClick={applyButton.onClickCallback}
        >
          {applyButton.title}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmCampaignDialog;

interface ContentProps {
  selectedGroup?: Group | null;
  selectedStore?: IStore | null;
  paymentMethod?: IPaymentMethod | null;
  total?: number;
}

const ConfirmCampaignDialogContent = ({
  selectedGroup,
  selectedStore,
  paymentMethod,
  total,
}: ContentProps) => {
  return (
    <Grid>
      <Stack py={1.5} direction="row" justifyContent="space-between">
        <Typography variant="body2">Group</Typography>
        <Typography variant="subtitle2">{selectedGroup?.businessName}</Typography>
      </Stack>
      <Stack py={1.5} direction="row" justifyContent="space-between">
        <Typography variant="body2">Store</Typography>
        <Typography variant="subtitle2">{selectedStore?.name}</Typography>
      </Stack>
      <Divider />
      <Stack py={1.5} direction="row" justifyContent="space-between">
        <Typography variant="body2">Payment</Typography>
        <Typography variant="subtitle2">{`**** **** **** ${paymentMethod?.last4}`}</Typography>
      </Stack>
      <Stack py={1.5} direction="row" justifyContent="space-between">
        <Typography variant="body2">Total</Typography>
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="subtitle2" sx={{ color: 'error.main' }}>
            {total ? fCurrency(total) : '-'}
          </Typography>
          <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
            (VAT included if applicable)
          </Typography>
        </Box>
      </Stack>
    </Grid>
  );
};
