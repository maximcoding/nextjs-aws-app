import { Box, Typography } from '@mui/material';

interface IProps {
  title: string;
  subtitle: string;
  subtitle2?: string;
}

export default function StepInfo({ title, subtitle, subtitle2, ...other }: IProps) {
  return (
    <Box
      sx={{
        p: { xs: 1, sm: 1, md: 1 },
        my: { xs: 1, sm: 1, md: 1 },
        display: 'flex',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <Box>
        <Typography component="h3" variant="h3">
          {title}
        </Typography>
        <Box sx={{ mb: { xs: 1, sm: 1, md: 1 } }}>
          <Typography component="p">{subtitle}</Typography>
          <Typography component="p">{subtitle2}</Typography>
        </Box>
      </Box>
    </Box>
  );
}
