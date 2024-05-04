// @mui
import { Accordion, Typography, AccordionSummary, AccordionDetails } from '@mui/material';
 
// components
import Iconify from '../../components/iconify';

// ----------------------------------------------------------------------

export default function FaqsList({ faq }: any) {
  return (
    <div>
      {faq?.faqsList?.map((accordion: any) => (
        <Accordion key={accordion.id}>
          <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}>
            <Typography variant="subtitle1">{accordion.heading}</Typography>
          </AccordionSummary>

          <AccordionDetails>
            <Typography>{accordion.detail}</Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </div>
  );
}
