import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormHelperText,
  Grid,
  Input,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Iconify from 'src/components/iconify';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import Avatar from '@mui/material/Avatar';
import StepInfo from 'src/sections/@dashboard/createCampaign/components/stepInfo/stepInfo';
import { useRouter } from 'next/router';
import { useSocialContext } from '@/src/hooks/useSocialContext.hook';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { BudgetPricing, SocialContent } from '@/src/types/api';
import usePayments from '@/src/hooks/usePayments.hook';
import { SetupIntentCardDialog } from '@/src/components/stripe/SetupIntentCardDialog';
import { fCurrency, fNumber, fShortenNumber } from '@/src/utils/formatNumber';
import useApi from '@/src/hooks/useApi';
import { LoadingButton } from '@mui/lab';
import * as React from 'react';
import { useSnackbar } from 'notistack';
import ConfirmCampaignDialog from '@/src/sections/@dashboard/createCampaign/components/ConfirmCampaignDialog';
import { PATH_DASHBOARD } from '@/src/routes/paths';

export default function LaunchCampaignPage({ content }: any) {
  const { push } = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const router = useRouter();
  const {
    selectedStore,
    selectedGroup,
    userProfile,
    setIsCampaignsLoaded,
    isGroupSelected,
    isUserProfileLoaded,
    isStoresLoaded,
  } = useUserProfileContext();
  const { selectedSocialPosts, cleanPreviousCampaignData } = useSocialContext();
  const { getBudgetOptions, createCampaign, getCampaignCommitmentOptions } = useApi();
  const [isProcessing, setIsProcessing] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const {
    isLoading: isPaymentLoading,
    fetchPaymentMethods,
    paymentsMethods,
    paymentMethod,
    setPaymentMethod,
  } = usePayments();
  const defaultMediaBudget = 0;
  const defaultServiceFree = 5900;
  const stepMediaBudget = 100;
  const [maxMediaBudget, setMaxMediaBudget] = useState<number>();
  const [minMediaBudget, setMinMediaBudget] = useState<number>(defaultMediaBudget);
  const [mediaBudget, setMediaBudget] = useState<number>(defaultMediaBudget);
  const [serviceFee, setServiceFee] = useState<number>(defaultServiceFree);
  const [total, setTotal] = useState<number>(0);
  const [prices, setPrices] = useState<BudgetPricing[]>([]);
  const [campaignName, setCampaignName] = useState<string>('');
  const [adViewsRate, setAdViewsRate] = useState<number | null>(null);
  const [adViews, setAdViews] = useState<number | null>(null);
  const [regionFrequency, setRegionFrequency] = useState<number | null>(null);
  const [customerBase, setCustomerBase] = useState<number | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<BudgetPricing>();
  const [showCardDialog, setShowCardDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [discount, setDiscount] = useState<number>(5);

  const discountApplied = (value: number) => {
    // setTotal(total - discount);
  };

  const sliderChanged = (event: Event, budget: number | number[]) => {
    setSelectedPrice(prices.find((obj) => +obj.value === budget));
    setMediaBudget(Number(budget));
    const totalPrice = Number(budget) + serviceFee; // - calculatedDiscount
    setTotal(totalPrice);
    const calculatedAdViews = adViewsRate ? mediaBudget / adViewsRate : 0;
    setAdViews(calculatedAdViews);
    setCustomerBase(regionFrequency ? calculatedAdViews / regionFrequency : 0);
    // const calculatedDiscount = discountCalc(Number(budget));
    // setDiscount(calculatedDiscount);
    // setServiceFee(totalPrice >= 3000 ? 0 : defaultServiceFree);
  };

  const paymentCardChanged = async (event: any) => {
    const paymentId: string = event.target.value;
    const selected = paymentsMethods.find((obj) => obj.id === paymentId);
    if (selected) {
      setPaymentMethod(selected);
    }
  };

  const cardDialogClosed: VoidFunction = useCallback(async () => {
    setShowCardDialog(false);
    if (userProfile.stripeId) {
      const res = await fetchPaymentMethods(userProfile.stripeId, true);
      console.log('onCloseNewCardDialog -> loadPaymentMethods', res);
    }
  }, [fetchPaymentMethods, userProfile.stripeId]);

  const addNewCardCancelled = async () => setShowCardDialog(false);

  const addNewCardClicked = async () => setShowCardDialog(true);

  const campaignNameChanged = (event: any) => {
    setCampaignName(event.target.value);
  };

  const confirmCampaignClicked: Function = useCallback(async () => {
    setIsCampaignsLoaded(false);
    setIsProcessing(true);

    const onCreateCampaignSuccess = (res: any) => {
      enqueueSnackbar('Campaign has been launched successfully', { variant: 'success' });
      push(PATH_DASHBOARD.campaigns);
      setIsProcessing(false);
      cleanPreviousCampaignData();
      setShowConfirmDialog(false);
    };

    const onCreateCampaignError = (error: Error) => {
      enqueueSnackbar('Error :' + error.message, { variant: 'error' });
      setIsProcessing(false);
      setShowConfirmDialog(false);
    };

    await createCampaign(
      {
        campaignName: campaignName?.trim(),
        storeId: selectedStore?.id as string,
        groupId: selectedGroup?.id as string,
        priceId: selectedPrice?.id as string,
        paymentMethodId: paymentMethod?.id as string,
        contentRemoteIds: selectedSocialPosts?.map((obj) => obj.remoteId),
        adViewsCommitment: adViews + '',
        customersCommitment: customerBase + '',
      },
      onCreateCampaignSuccess,
      onCreateCampaignError
    );
  }, [
    createCampaign,
    paymentMethod,
    router,
    selectedGroup,
    selectedPrice,
    selectedSocialPosts,
    selectedStore,
  ]);

  const checkoutClicked = useCallback(async () => {
    if (paymentMethod && selectedGroup && selectedStore && selectedPrice) {
      setShowConfirmDialog(true);
    }
  }, [selectedGroup, paymentMethod, selectedStore, selectedPrice]);

  useEffect(() => {
    const validateForm = () => {
      const hasPaymentMethod = !!paymentMethod?.id;
      const hasCampaignName = campaignName.trim() !== '';
      const hasSelectedContent = !!selectedSocialPosts?.length;
      setIsValid(hasPaymentMethod && hasCampaignName && hasSelectedContent);
    };
    validateForm();
  }, [campaignName, paymentMethod]);

  useEffect(() => {
    if (paymentsMethods.length) {
      return;
    }
    if (userProfile.stripeId) {
      fetchPaymentMethods(userProfile.stripeId);
      setIsProcessing(false);
    }
  }, [userProfile, fetchPaymentMethods, paymentsMethods.length]);

  useEffect(() => {
    if (serviceFee && prices?.length) {
      return;
    }
    getBudgetOptions().then((options: any) => {
      const fee: number = Number(options.serviceFee.slice(0, -2));
      const fixedOptions: BudgetPricing[] = options.pricingOptions?.map((option: BudgetPricing) => {
        return {
          id: option.id,
          value: Number(option.value?.slice(0, -2)) - fee,
        };
      });
      const minBudget = Number(fixedOptions[fixedOptions?.length - 1].value);
      const maxBudget = Number(fixedOptions[0].value);
      setServiceFee(fee);
      setPrices(fixedOptions);
      setTotal(fee + minBudget);
      setSelectedPrice(fixedOptions[0]);
      setMediaBudget(minBudget);
      setMaxMediaBudget(maxBudget);
      setMinMediaBudget(minBudget);
    });
  }, [getBudgetOptions]);

  useEffect(() => {
    if (!mediaBudget || (adViews && customerBase)) {
      return;
    }
    getCampaignCommitmentOptions().then((res) => {
      if (res?.adViewsRate) {
        const viewsRate = JSON.parse(res?.adViewsRate);
        setAdViewsRate(viewsRate.Default);
        const calculatedAdViews = mediaBudget / viewsRate.Default;
        setAdViews(calculatedAdViews);
        if (res?.idealAdFrequency) {
          const regionFreq = JSON.parse(res?.idealAdFrequency);
          setRegionFrequency(regionFreq.Default);
          setCustomerBase(calculatedAdViews / regionFreq.Default);
        }
      }
    });
  }, [getCampaignCommitmentOptions, mediaBudget]);

  const checkCampaignData = () => {
    let validationMessage = '';
    let redirectPath = '';
    if (!selectedGroup) {
      validationMessage = 'Social platform not connected';
      redirectPath = PATH_DASHBOARD.createCampaign.loginSocial;
    }
    if (!selectedSocialPosts) {
      validationMessage = 'Missing selected social content';
      redirectPath = PATH_DASHBOARD.createCampaign.selectSocialBusinessPosts;
    }
    if (!selectedStore || !selectedStore?.address) {
      validationMessage = 'Social platform not connected';
      redirectPath = PATH_DASHBOARD.createCampaign.connectStoreManually;
    }
    if (!selectedStore?.type) {
      validationMessage = 'Social platform not connected';
      redirectPath = PATH_DASHBOARD.createCampaign.selectStorePOS;
    }
    if (validationMessage) {
      enqueueSnackbar(validationMessage, { variant: 'warning' });
      push(redirectPath);
    }
  };

  useEffect(() => {
    if (
      !isStoresLoaded ||
      !isUserProfileLoaded ||
      !isGroupSelected ||
      isPaymentLoading ||
      isProcessing
    ) {
      return;
    }
    checkCampaignData();
  }, [isStoresLoaded, isUserProfileLoaded, isGroupSelected, isPaymentLoading, isProcessing]);

  return (
    <Grid container spacing={2}>
      <Grid item md={12} sm={12} xs={12}>
        <Box sx={{ display: 'flex', justifyContent: 'center' }} textAlign="center">
          <StepInfo
            title={content?.pageHeading}
            subtitle={content?.pageDescription}
            subtitle2={content?.pageDescriptionTwo}
          />
        </Box>
      </Grid>
      <Grid item md={8}>
        <Box
          my={2}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Campaign name"
            value={campaignName}
            onChange={campaignNameChanged}
          />
        </Box>
        {/* </Card> */}
        <Card sx={{ mb: 3 }}>
          <CardHeader title={content?.deliveryOptionsHeading} />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item md={6} sm={6} xs={6}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    border: '1px solid',
                    borderColor: 'primary.main',
                    borderRadius: '10px',
                    py: { xs: '10px', sm: 2.5, md: 5 },
                    px: { xs: '5px', sm: 2.5, md: 5 },
                  }}
                >
                  <Iconify
                    icon="mdi:account-circle"
                    sx={{
                      display: { xs: 'none', sm: 'none', md: 'block' },
                      height: '24px',
                      width: '24px',
                    }}
                  />
                  <Box ml={{ xs: 0.5, md: 2 }}>
                    <Typography component="h6" variant="h6" pb="5px">
                      {customerBase ? fNumber(customerBase) : <CircularProgress size={16} />}
                    </Typography>
                    <Typography>Customer Base</Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item md={6} sm={6} xs={6}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    border: '1px solid',
                    borderColor: 'primary.main',
                    borderRadius: '10px',
                    py: { xs: '10px', sm: 2.5, md: 5 },
                    px: { xs: '5px', sm: 2.5, md: 5 },
                  }}
                >
                  <Iconify
                    icon="material-symbols:keyboard-arrow-up"
                    sx={{
                      height: '24px',
                      width: '24px',
                      display: { xs: 'none', sm: 'none', md: 'block' },
                    }}
                  />
                  <Box ml={2}>
                    <Typography component="h6" variant="h6" pb="5px">
                      {adViews ? fNumber(adViews) : <CircularProgress size={16} />}
                      {adViews ? 'k' : ''}
                    </Typography>
                    <Typography>Ad Views</Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
        <Card>
          <CardHeader
            title={content?.mediaBudgetHeading}
            action={
              <Typography color="primary.main" fontSize="16px" fontWeight={700}>
                ${mediaBudget}
              </Typography>
            }
          />
          <CardContent sx={{ minHeight: '100px' }}>
            {!mediaBudget && <CircularProgress size={24} />}
            {!!mediaBudget && (
              <Grid container mt={2}>
                <Grid item md={12} sm={12} xs={12}>
                  <Slider
                    size="medium"
                    value={mediaBudget}
                    valueLabelDisplay="auto"
                    marks
                    step={stepMediaBudget}
                    min={minMediaBudget}
                    max={maxMediaBudget}
                    defaultValue={defaultMediaBudget}
                    onChange={sliderChanged}
                  />
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
        <Card sx={{ mt: 2 }}>
          <CardHeader title={content?.paymentOptionsHeading} />
          <Grid container p={2} spacing={2}>
            <Grid md={12} item>
              <Box
                sx={{
                  background: '#FFFFFF',
                  border: '1px solid rgba(145, 158, 171, 0.24)',
                  boxShadow: '0px 20px 40px -4px rgba(145, 158, 171, 0.16)',
                  borderRadius: '8px',
                  p: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Grid container>
                  <Grid item md={12} display="flex" justifyContent="space-between">
                    <Box display="flex" alignItems="center">
                      <Box ml={2}>
                        <Iconify icon="mdi:tick-circle" color="#3fd1f3" />
                      </Box>
                      <Box ml={2}>
                        <Typography variant="subtitle2">Credit /Debit card</Typography>
                        <Typography variant="body2">
                          We support Mastercard, Visa, Discover and Stripe.
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex">
                      <Iconify icon="logos:visaelectron" width={40} />
                    </Box>
                  </Grid>
                  <Grid item md={12} mt="24px">
                    <Stack
                      alignItems="center"
                      sx={{
                        px: 1,
                      }}
                    >
                      {(isPaymentLoading || !paymentsMethods?.length) && (
                        <Stack sx={{ minHeight: 56 }}>
                          <CircularProgress size={24} />
                        </Stack>
                      )}
                      {!isPaymentLoading && !!paymentsMethods?.length && (
                        <FormControl fullWidth>
                          <InputLabel>Cards</InputLabel>
                          <Select
                            value={paymentMethod?.id || ''}
                            label="Cards"
                            onChange={paymentCardChanged}
                          >
                            {paymentsMethods?.map((obj) => (
                              <MenuItem value={obj?.id} key={obj?.id}>
                                {`${obj?.brand} - **** **** **** ${obj?.last4}`}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )}
                    </Stack>

                    {/* {showCardForm && <AddNewStripeCard />} */}
                    {/* {showCardForm && (<CreatePaymentIntentDialog onClose={onCloseNewCardDialog} open={showCardForm}/>)} */}
                    <SetupIntentCardDialog
                      onClose={cardDialogClosed}
                      onCancel={addNewCardCancelled}
                      open={showCardDialog}
                    />
                    <Stack alignItems="flex-start" sx={{ px: 3, width: 1 }}>
                      <Button
                        size="small"
                        startIcon={<Iconify icon="eva:plus-fill" />}
                        onClick={addNewCardClicked}
                        sx={{ my: 3 }}
                      >
                        Add new card
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </Box>
            </Grid>
          </Grid>
        </Card>
      </Grid>
      <Grid item md={4}>
        <Grid container>
          <Grid item md={12} sm={12} xs={12} mb={2}>
            <Card>
              <CardHeader
                title="Campaign Posts"
                sx={{
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                }}
              />
              <CardContent sx={{ height: '300px', overflowY: 'scroll' }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                  }}
                >
                  {selectedSocialPosts?.length === 0 && <CircularProgress />}
                </Box>
                {!!selectedSocialPosts?.length && (
                  <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
                    {selectedSocialPosts.map((social: SocialContent) => (
                      <ListItem key={social.id || social.remoteId}>
                        <ListItemAvatar>
                          <Avatar sx={{ borderRadius: '5px' }} src={social.image} alt={social.id} />
                        </ListItemAvatar>
                        <ListItemText
                          primary={social.message}
                          secondary={new Date(social.createTime)?.toDateString()}
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>
          {/* <Grid item md={12} sm={12} xs={12} mb={2}> */}
          {/*   <TextField */}
          {/*     disabled={true} */}
          {/*     fullWidth */}
          {/*     placeholder="Discount codes / Gifts" */}
          {/*     value="" */}
          {/*     InputProps={{ */}
          {/*       endAdornment: ( */}
          {/*         <InputAdornment position="end"> */}
          {/*           <Button disabled onClick={() => discountApplied(discount)} sx={{ mr: -0.5 }}> */}
          {/*             Apply */}
          {/*           </Button> */}
          {/*         </InputAdornment> */}
          {/*       ), */}
          {/*     }} */}
          {/*   /> */}
          {/* </Grid> */}
          <Grid item md={12} sm={12} xs={12} mb={2}>
            <Card sx={{ mb: 3 }}>
              <CardHeader
                title={content?.orderSummaryHeading}
                // action={
                //   <Button
                //     size="small"
                //     onClick={onEdit}
                //     startIcon={<Iconify icon="eva:edit-fill" />}
                //   >
                //     Edit
                //   </Button>
                // }
              />

              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Service Fee
                    </Typography>
                    <Typography variant="subtitle2">
                      {serviceFee ? fCurrency(serviceFee) : '-'}
                    </Typography>
                  </Stack>

                  {/* <Stack direction="row" justifyContent="space-between"> */}
                  {/*   <Typography variant="body2" sx={{ color: 'text.secondary' }}> */}
                  {/*     Discount */}
                  {/*   </Typography> */}
                  {/*   <Typography variant="subtitle2"> */}
                  {/*     {discount ? fCurrency(-discount) : '-'} */}
                  {/*   </Typography> */}
                  {/* </Stack> */}

                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Media Budget
                    </Typography>
                    <Typography variant="subtitle2">
                      {mediaBudget ? fCurrency(mediaBudget) : mediaBudget}
                    </Typography>
                  </Stack>
                  <Divider />
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="subtitle1">Total</Typography>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="subtitle1" sx={{ color: 'error.main' }}>
                        {total ? fCurrency(total) : '-'}
                      </Typography>
                      <Typography variant="caption" sx={{ fontStyle: 'italic' }}>
                        (VAT included if applicable)
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
            <LoadingButton
              loading={isProcessing}
              disabled={!isValid}
              onClick={checkoutClicked}
              fullWidth
              size="large"
              type="submit"
              variant="contained"
            >
              {content?.checkoutButtonText}
            </LoadingButton>
          </Grid>
        </Grid>
      </Grid>
      <ConfirmCampaignDialog
        contentProps={{ paymentMethod, selectedGroup, selectedStore, total }}
        title={'Campaign Details'}
        open={showConfirmDialog}
        cancelButton={{
          title: 'Cancel',
          onClickCallback: () => setShowConfirmDialog(false),
        }}
        applyButton={{
          loading: isProcessing,
          title: 'Confirm',
          onClickCallback: () => confirmCampaignClicked(),
          disabled: !isValid,
        }}
        onClose={() => {}}
      />
    </Grid>
  );
}
