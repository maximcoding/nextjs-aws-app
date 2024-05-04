// @mui
import { DataGrid, GridColDef, GridValueGetterParams } from '@mui/x-data-grid';
import {   Avatar, Typography, Box } from '@mui/material';
// components
import Iconify from '../../../../components/iconify';
// ----------------------------------------------------------------------

const columns: GridColDef[] = [
  // {
  //   field: 'id',
  //   headerName: 'Id',
  //   width: 200,
  //   editable: true,
  // },
  {
    field: 'customer',
    headerName: 'Customer',
    width: 200,
    editable: true,
    renderCell: (params) => {
      return (
        <>
          <Avatar src={params?.row?.customer?.avatar} sx={{ mr: '10px' }} />
          <Box>
            <Typography variant="subtitle2">{params?.row?.customer?.contact}</Typography>
            <Typography variant="body2">{params?.row?.purchaseType}</Typography>
          </Box>
        </>
      );
    },
  },
  {
    field: 'purchaseTime',
    headerName: 'Purchase Time',
    width: 180,
    editable: true,
  },
  {
    field: 'lastVisit',
    headerName: 'Last Visit',
    type: 'number',
    width: 180,
    align: 'left',
    headerAlign: 'left',
  },
  {
    field: 'daysSince',
    headerName: 'Days Since',
    description: 'This column has a value getter and is not sortable.',
    width: 180,
    valueGetter: (params: GridValueGetterParams) => `${params.row.daysSince || ''} Days`,
  },
  {
    field: 'storeVisits',
    headerName: 'Store Visits',
    width: 180,
    align: 'left',
    renderCell: (params) => {
      return (
        <>
          <Iconify icon="fluent-emoji:yellow-heart" sx={{ mr: 1 }} /> {params.row.storeVisits}
        </>
      );
    },
  },
  {
    field: 'spent',
    headerName: 'Spent',
    width: 180,
    align: 'left',
    renderCell: (params) => {
      return (
        <Box
          sx={{
            bgcolor: 'primary.lighter',
            color: 'primary.dark',
            fontWeight: 700,
            p: '6px',
            borderRadius: '5px',
          }}
        >
          {` $ ${params.row.spent}`}
        </Box>
      );
    },
  },
  {
    field: 'adViews',
    headerName: 'Ad Views',
    width: 180,
    align: 'left',
  },
  {
    field: 'invoice',
    headerName: ' ',
    width: 150,
    align: 'right',
    sortable: false,
    disableColumnMenu: true,
    renderCell: (params) => {
      return <Iconify icon="fa-solid:file-invoice-dollar" sx={{ mr: 1 }} />;
    },
  },
];
 

type IProps = {
  data: {
    id: string;
    customer: {
      avatar: string;
      contact?: string;
    };

    purchaseType: string;
    purchaseTime: string;
    lastVisit: string;
    daysSince: number;
    storeVisits: number;
    spent: number;
    adViews: number;
  }[];
};

export default function DataGridBasic({ data }: IProps) {
  return <DataGrid density="comfortable" columns={columns} rows={data} disableSelectionOnClick />;
}
