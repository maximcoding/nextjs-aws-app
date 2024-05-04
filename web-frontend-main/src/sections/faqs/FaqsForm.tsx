import { m } from 'framer-motion';
// @mui
import { Button, Typography, TextField, Stack } from '@mui/material';
//
import { varFade, MotionViewport } from '../../components/animate';

// ----------------------------------------------------------------------

export default function FaqsForm({ faq }: any) {
  return (
    <Stack component={MotionViewport} spacing={3}>
      <m.div variants={varFade().inUp}>
        <Typography variant="h4">{faq?.formHeading}</Typography>
      </m.div>

      <m.div variants={varFade().inUp}>
        <TextField fullWidth label={faq?.formLabels[0]} />
      </m.div>

      <m.div variants={varFade().inUp}>
        <TextField fullWidth label={faq?.formLabels[1]} />
      </m.div>

      <m.div variants={varFade().inUp}>
        <TextField fullWidth label={faq?.formLabels[2]} />
      </m.div>

      <m.div variants={varFade().inUp}>
        <TextField fullWidth label={faq?.formLabels[3]} multiline rows={4} />
      </m.div>

      <m.div variants={varFade().inUp}>
        <Button size="large" variant="contained">
          {faq?.formButtonText}
        </Button>
      </m.div>
    </Stack>
  );
}
