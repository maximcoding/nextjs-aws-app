import { useMemo, useState, MouseEvent } from 'react';
import { useRouter } from 'next/router';
// @mui
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Rating,
  IconButton,
  MenuItem,
  FormControl,
  Button,
  Chip,
  Menu,
  Typography,
  Select,
} from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridSelectionModel,
  GridFilterInputValueProps,
  GridToolbarContainer,
  GridToolbarFilterButton,
  GridToolbarExport,
} from '@mui/x-data-grid';
import { PATH_DASHBOARD } from '@/src/routes/paths';
import { CampaignWithStatistics } from '@/src/hooks/useCampaignsStatistics.hook';
import _isNumber from 'lodash/isNumber';
import { useSocialContext } from '@/src/hooks/useSocialContext.hook';
import Label from '../../../../components/label';
import Iconify from '../../../../components/iconify';

type IProps = {
  campaigns: Array<CampaignWithStatistics>;
  options: any;
  onChangeStatisticsFilter: any;
  value: any;
  hideRevenue?: boolean;
};

export default function DataGridPausedCampaigns({
  campaigns,
  options,
  onChangeStatisticsFilter,
  value,
  hideRevenue,
}: IProps) {
  function CustomToolbar() {
    const { cleanPreviousCampaignData } = useSocialContext();
    const router = useRouter();

    const handleNewCampaingClick = () => {
      cleanPreviousCampaignData();
      router.push(PATH_DASHBOARD.createCampaign.loginSocial);
    };

    return (
      <GridToolbarContainer>
        {/* <FormControl
          sx={{
            width: { md: 280 },
            textAlign: 'left',
          }}
        >
          <Select
            sx={{ '& .MuiOutlinedInput-input': { p: '5px 10px !important', mr: '10px' } }}
            value={value}
            onChange={(event) => onChangeStatisticsFilter(event.target.value)}
          >
            {options.map((option: any) => (
              <MenuItem key={option} value={option.value}>
                {option.value}
              </MenuItem>
            ))}
          </Select>
        </FormControl> */}

        <GridToolbarFilterButton />
        {/* <GridToolbarExport /> */}
        <Box sx={{ ml: 'auto' }}>
          <Button
            variant="contained"
            onClick={handleNewCampaingClick}
            sx={{ color: 'white !important' }}
          >
            New Campaign
          </Button>
        </Box>
      </GridToolbarContainer>
    );
  }

  const [selectionModel, setSelectionModel] = useState<GridSelectionModel>([]);

  const selected = campaigns.filter((row: any) => selectionModel.includes(row.id));

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Campaign Name',
      width: 400,
    },
    {
      field: 'adsViews',
      headerName: 'Ads',
      width: 270,
      renderCell: (params) => {
        return <Typography>{params?.row?.statistics.adViews}</Typography>;
      },
    },
    {
      field: 'audience',
      type: 'number',
      align: 'left',
      headerAlign: 'left',
      headerName: 'Audience',
      width: 200,
      renderCell: (params) => {
        return <Typography>{params?.row?.statistics.audience}</Typography>;
      },
    },
    {
      field: 'spent',
      type: 'number',
      align: 'left',
      headerAlign: 'left',
      headerName: 'Spent',
      width: 200,
      renderCell: (params) => {
        return <Typography>{params?.row?.statistics.spent}</Typography>;
      },
    },

    {
      field: 'ROAS',
      type: 'number',
      headerAlign: 'left',
      align: 'left',
      headerName: 'ROAS',
      width: 120,
      renderCell: (params) => {
        const spent = params.row.statistics.spent;
        const revenue = params.row.statistics.revenue;
        const roas = useMemo(() => {
          if (!_isNumber(spent) || !_isNumber(revenue) || spent <= 0 || revenue <= 0) {
            return '-';
          }
          return `X${Math.round(revenue / spent)}`;
        }, [revenue, spent]);

        return <>{!hideRevenue && roas}</>;
      },
    },

    {
      field: 'revenue',
      type: 'number',
      headerAlign: 'left',
      align: 'left',
      headerName: 'Revenue',
      width: 160,
      renderCell: (params) => {
        const statistics = params?.row?.statistics;
        return (
          <>
            {hideRevenue && statistics?.revenue ? (
              <>
                <Chip
                  label={`$${Math.floor(Number(statistics?.revenue / 100)).toLocaleString()}`}
                  sx={{ bgcolor: 'primary.lighter', color: 'primary.dark', fontWeight: 700 }}
                />
              </>
            ) : (
              '-'
            )}
          </>
        );
      },
    },

    {
      field: 'action',
      headerName: ' ',
      width: 80,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        return (
          <>
            <IconButton
              id="menu"
              aria-controls={open ? 'demo-positioned-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={open ? 'true' : undefined}
              onClick={handleClick}
            >
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
            <Menu
              id="demo-positioned-menu"
              aria-labelledby="menu"
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
            >
              <MenuItem onClick={handleClose}>
                <Iconify sx={{ mr: '10px' }} icon="material-symbols:play-arrow" /> Activate
              </MenuItem>
              <MenuItem onClick={handleClose}>
                <Iconify sx={{ mr: '10px' }} icon="ph:pen-fill" /> Edit
              </MenuItem>
              <MenuItem onClick={handleClose} sx={{ color: 'red' }}>
                <Iconify sx={{ mr: '10px' }} icon="ri:delete-bin-line" /> Delete
              </MenuItem>
            </Menu>
          </>
        );
      },
    },
  ];
  return (
    <DataGrid
      density="comfortable"
      disableSelectionOnClick
      rows={campaigns}
      columns={columns}
      pagination
      onSelectionModelChange={(newSelectionModel) => {
        setSelectionModel(newSelectionModel);
      }}
      components={{
        Toolbar: CustomToolbar,
      }}
    />
  );
}

// ----------------------------------------------------------------------

function RenderStatus(getStatus: string) {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';
  return (
    <Label
      variant={isLight ? 'soft' : 'filled'}
      color={(getStatus === 'busy' && 'error') || (getStatus === 'away' && 'warning') || 'success'}
      sx={{ mx: 'auto' }}
    >
      {getStatus}
    </Label>
  );
}

// ----------------------------------------------------------------------

function RatingInputValue({ item, applyValue }: GridFilterInputValueProps) {
  return (
    <Box sx={{ p: 1, height: 1, alignItems: 'flex-end', display: 'flex' }}>
      <Rating
        size="small"
        precision={0.5}
        placeholder="Filter value"
        value={Number(item.value)}
        onChange={(event, newValue) => {
          applyValue({ ...item, value: newValue });
        }}
      />
    </Box>
  );
}
