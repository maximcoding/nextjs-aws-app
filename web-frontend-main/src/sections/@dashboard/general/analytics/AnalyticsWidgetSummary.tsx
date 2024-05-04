// @mui
import { useTheme } from '@mui/material/styles';
import { Card, Typography, CardProps, Button, CircularProgress } from '@mui/material';
// utils
// import { bgGradient } from '../../../../utils/cssStyles';
// import { fShortenNumber } from '../../../../utils/formatNumber';
// theme
import { ColorSchema } from '@/src/theme/palette';
import { LoadingButton } from '@mui/lab';
import Iconify from '../../../../components/iconify';

// ----------------------------------------------------------------------

interface Props extends CardProps {
  title: string;
  isLoading?: boolean;
  isChecked?: boolean;
  buttonText: string;
  total?: number;
  icon: string;
  color?: ColorSchema;
  disableButton?: boolean;
  onClick?: any;
  disabled?: boolean;
}

export default function AnalyticsWidgetSummary({
  title,
  isLoading,
  isChecked,
  buttonText = '',
  total,
  icon,
  color = 'primary',
  sx,
  disableButton = false,
  onClick,
  disabled,
  ...other
}: Props) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        py: 5,
        boxShadow: 0,
        textAlign: 'center',
        color: theme.palette[color].darker,
        bgcolor: theme.palette[color].lighter,
        ...sx,
      }}
      {...other}
    >
      <Iconify
        icon={icon}
        sx={{
          mb: 3,
          p: 2.5,
          width: 84,
          height: 84,
          // borderRadius: '50%',
          // color: theme.palette[color].dark,
          // ...bgGradient({
          //   direction: '135deg',
          //   startColor: `${alpha(theme.palette[color].dark, 0)} 0%`,
          //   endColor: `${alpha(theme.palette[color].dark, 0.24)} 100%`,
          // }),
        }}
      />

      {/* <Typography variant="h3">{fShortenNumber(total)}</Typography> */}

      <Typography variant="subtitle2" sx={{ opacity: 0.64, mb: 4 }}>
        {title}
      </Typography>
      {isChecked && (
        <Iconify
          icon={isChecked ? 'eva:checkmark-circle-2-fill' : 'eva:clock-outline'}
          sx={{
            width: 40,
            height: 40,
            color: 'success.main',
          }}
        />
      )}
      {!isChecked && (
        <LoadingButton
          disabled={disabled}
          color="primary"
          size="large"
          type="submit"
          variant="contained"
          // @ts-ignore
          onClick={onClick}
          loading={isLoading}
          sx={{
            bgcolor: 'primary',
            color: (the) => (the.palette.mode === 'light' ? 'common.white' : 'grey.800'),
            '&:hover': {
              bgcolor: 'primary.dark',
              color: (the) => (the.palette.mode === 'light' ? 'common.white' : 'grey.800'),
            },
          }}
        >
          {buttonText}
        </LoadingButton>
      )}
    </Card>
  );
}
