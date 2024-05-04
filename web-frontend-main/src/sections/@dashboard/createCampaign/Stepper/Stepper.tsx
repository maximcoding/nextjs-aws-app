import { ReactNode } from 'react';
// @mui
import { Step, Stepper, StepLabel, Container } from '@mui/material';

// ----------------------------------------------------------------------

const steps = ['Connect Socials', 'Connect POS', 'Launch Campaign'];

interface StepperProps {
  children: ReactNode;
  startPoint: number;
}

export default function CustomStepper({ children, startPoint }: StepperProps) {
  return (
    <Container maxWidth="lg">
      <Stepper activeStep={startPoint} alternativeLabel>
        {steps.map((label, index) => {
          const stepProps: { completed?: boolean } = {};
          const labelProps: { optional?: React.ReactNode } = {};

          return (
            <Step key={label} {...stepProps}>
              <StepLabel {...labelProps}>{label}</StepLabel>
            </Step>
          );
        })}
      </Stepper>
      {children}
    </Container>
  );
}
