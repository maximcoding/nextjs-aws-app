import { Grid } from '@mui/material';
import { AccountBillingAddressBook, AccountBillingInvoiceHistory } from '../user/account';

export default function Billing() {
  return (
    <Grid container spacing={5}>
      <Grid item xs={12} lg={8}>
        <AccountBillingAddressBook
          addressBook={[
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b1',
              name: 'Jayvion Simon',
              phone: '365-374-4961',
              country: 'Kenya',
              state: 'New Hampshire',
              city: 'East Sambury',
              street: '41256 Kamille Turnpike',
              zipCode: '85807',
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b2',
              name: 'Lucian Obrien',
              phone: '904-966-2836',
              country: 'Madagascar',
              state: 'New Hampshire',
              city: 'East Sambury',
              street: '41256 Kamille Turnpike',
              zipCode: '85807',
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b3',
              name: 'Deja Brady',
              phone: '399-757-9909',
              country: 'Netherlands Antilles',
              state: 'New Hampshire',
              city: 'East Sambury',
              street: '41256 Kamille Turnpike',
              zipCode: '85807',
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b4',
              name: 'Harrison Stein',
              phone: '692-767-2903',
              country: 'Azerbaijan',
              state: 'New Hampshire',
              city: 'East Sambury',
              street: '41256 Kamille Turnpike',
              zipCode: '85807',
            },
          ]}
        />
      </Grid>
      <Grid item xs={12} lg={4}>
        <AccountBillingInvoiceHistory
          invoices={[
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b1',
              createdAt: '2023-03-31T10:23:36.939Z',
              price: 16.19,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b2',
              createdAt: '2023-03-30T09:23:36.939Z',
              price: 35.71,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b3',
              createdAt: '2023-03-29T08:23:36.939Z',
              price: 34.3,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b4',
              createdAt: '2023-03-28T07:23:36.939Z',
              price: 93.1,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b5',
              createdAt: '2023-03-27T06:23:36.939Z',
              price: 55.47,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b6',
              createdAt: '2023-03-26T05:23:36.939Z',
              price: 89.09,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b7',
              createdAt: '2023-03-25T04:23:36.939Z',
              price: 44.39,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b8',
              createdAt: '2023-03-24T03:23:36.939Z',
              price: 26.92,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b9',
              createdAt: '2023-03-23T02:23:36.939Z',
              price: 45.35,
            },
            {
              id: 'e99f09a7-dd88-49d5-b1c8-1daf80c2d7b10',
              createdAt: '2023-03-22T01:23:36.939Z',
              price: 26.96,
            },
          ]}
        />
      </Grid>
    </Grid>
  );
}
