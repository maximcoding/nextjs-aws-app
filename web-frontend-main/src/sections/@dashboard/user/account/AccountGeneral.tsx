import * as Yup from 'yup';
import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Card, Stack, Typography } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { countries } from '@/src/assets/data';
import { CustomFile } from '@/src/components/upload';
import { useSnackbar } from 'notistack';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';
import api from '@/src/utils/api/api';
import FormProvider, {
  RHFSelect,
  RHFTextField,
  RHFUploadAvatar,
} from '../../../../components/hook-form';

type FormValuesProps = {
  displayName: string;
  firstName: string;
  lastName: string;
  email: string;
  photoURL: CustomFile | string | null;
  phoneNumber: string | null;
  country: string | null;
  address: string | null;
  state: string | null;
  city: string | null;
  zipCode: string | null;
  about: string | null;
  isPublic: boolean;
};

export default function AccountGeneral({ userSettingsContent }: any) {
  const { enqueueSnackbar } = useSnackbar();

  const { user, updateUserAttributes, currentAuthenticatedUser } = useAuthContext();

  const UpdateUserSchema = Yup.object().shape({
    firstName: Yup.string().required('Name is required'),
    lastName: Yup.string().required('Name is required'),
    phoneNumber: Yup.string().required('Phone number is required'),
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
    country: Yup.string().required('Country is required'),
    // photoUL: Yup.mixed().required('Avatar is required'),
  });

  const defaultValues = {
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    photoURL: user?.photoURL || null,
    phoneNumber: user?.phoneNumber || '',
    country: user?.country || '',
    // address: user?.address || '',
    // state: user?.state || '',
    // city: user?.city || '',
    // zipCode: user?.zipCode || '',
    // about: user?.about || '',
    // isPublic: user?.isPublic || false,
  };

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(UpdateUserSchema),
    defaultValues,
  });

  const {
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      const res = await updateUserAttributes(data.firstName, data.lastName);

      if (res) {
        const value = { firstName: data.firstName, lastName: data.lastName };
        // @ts-ignore
        api.updateUser(value);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];

      const newFile = Object.assign(file, {
        preview: URL.createObjectURL(file),
      });

      if (file) {
        setValue('photoURL', newFile, { shouldValidate: true });
      }
    },
    [setValue]
  );

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ py: 10, px: 3, textAlign: 'center' }}>
            <RHFUploadAvatar
              name="photoURL"
              maxSize={3145728}
              onDrop={handleDrop}
              helperText={
                <Typography
                  variant="h5"
                  sx={{
                    mt: 2,
                    mx: 'auto',
                    display: 'block',
                    textAlign: 'center',
                    color: 'text.secondary',
                  }}
                >
                  {user?.firstName} {user?.lastName} 👋
                </Typography>
              }
            />
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ p: 3 }}>
            <Box
              rowGap={3}
              columnGap={2}
              display="grid"
              gridTemplateColumns={{
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
              }}
            >
              <RHFTextField name="firstName" label={userSettingsContent?.generalFieldsName[0]} />
              <RHFTextField name="lastName" label="Last name" />

              <RHFTextField
                readonly
                name="phoneNumber"
                label={userSettingsContent?.generalFieldsName[2]}
              />
              <RHFTextField
                readonly
                name="email"
                label={userSettingsContent?.generalFieldsName[1]}
              />

              {/* <RHFSelect
                native
                name="country"
                label={userSettingsContent?.generalFieldsName[4]}
                placeholder="Country"
              >
                <option value="" />
                {countries.map((country) => (
                  <option key={country.code} value={country.label}>
                    {country.label}
                  </option>
                ))}
              </RHFSelect> */}
              {/* <RHFTextField name="address" label={userSettingsContent?.generalFieldsName[3]} />


              <RHFTextField name="state" label={userSettingsContent?.generalFieldsName[5]} />

              <RHFTextField name="city" label={userSettingsContent?.generalFieldsName[6]} />

              <RHFTextField name="zipCode" label={userSettingsContent?.generalFieldsName[7]} /> */}
            </Box>

            <Stack spacing={3} alignItems="flex-end" sx={{ mt: 3 }}>
              {/* <RHFTextField name="about" multiline rows={4} label="About" /> */}

              <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
                {/* TODO contentfull */}
                Save Changes
              </LoadingButton>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </FormProvider>
  );
}
