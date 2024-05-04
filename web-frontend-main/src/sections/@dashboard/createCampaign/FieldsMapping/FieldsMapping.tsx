import { useState } from 'react';
import { useRouter } from 'next/router';
import { Box, Button, Grid, MenuItem, Select, TextField } from '@mui/material';
// import XLSX from 'xlsx';
import Iconify from 'src/components/iconify';
import StepInfo from '../components/stepInfo';

export default function FieldsMapping({ fieldsMapping }: any) {
  const router = useRouter();
  //   const [data, setData] = useState<Array<Array<string>> | null>(null);

  //   function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
  //     const file = event.target.files?.[0];
  //     const reader = new FileReader();
  //     /* eslint-disable @typescript-eslint/no-shadow */
  //     reader.onload = function (event) {
  //       /* eslint-disable @typescript-eslint/no-shadow */
  //       const data = new Uint8Array(event.target?.result as ArrayBuffer);
  //       const workbook = XLSX.read(data, { type: 'array' });
  //       const sheetName = workbook.SheetNames[0];
  //       const worksheet = workbook.Sheets[sheetName];
  //       const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

  //       setData(json);
  //     };
  //     reader.readAsArrayBuffer(file as Blob);
  //   }

  return (
    <>
      {/* <div>
        <input type="file" onChange={handleFileUpload} />
        {data && (
          <table>
            <thead>
              <tr>
                {data[0].map((header, index) => (
                  <th key={index}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.slice(1).map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div> */}
      <StepInfo
        title={fieldsMapping?.fieldsMappingHeading}
        subtitle={fieldsMapping?.fieldsMappingDescriptionOne}
        subtitle2={fieldsMapping?.fieldsMappingDescriptionTwo}
      />
      <Grid container>
        <Grid container justifyContent="center" maxWidth="lg">
          <Grid item md={2} sm={3} xs={3} textAlign="center">
            <Iconify icon="bi:shop" width={45} color="success.main" />
          </Grid>
          <Grid item md={2} sm={3} xs={3} textAlign="center">
            <Iconify icon="material-symbols:double-arrow" width={45} color="success.main" />
          </Grid>
          <Grid item md={2} sm={3} xs={3} display="flex" justifyContent="center">
            <Box component="img" src="/logo/Favicon.png" width={30} />
          </Grid>
        </Grid>
        <Grid
          item
          md={12}
          sm={12}
          xs={12}
          mt={2}
          sx={{ mt: { xs: '10px', sm: '15px', md: '20px' } }}
        >
          <Grid container display="flex" justifyContent="center">
            <Grid md={2} sm={0} xs={0} item />
            <Grid md={3} sm={4} xs={4} item p={1}>
              <Select fullWidth placeholder="first name" defaultValue="first name">
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value="first name">First Name</MenuItem>
                <MenuItem value="last name">Last Name</MenuItem>
                <MenuItem value="e-mail">E-mail</MenuItem>
                <MenuItem value="phone">Phone</MenuItem>
              </Select>
            </Grid>
            <Grid md={5} sm={8} xs={8} item p={1}>
              <TextField fullWidth />
            </Grid>
            <Grid md={2} sm={0} xs={0} item />
            <Grid md={2} sm={0} xs={0} item />
            <Grid md={3} sm={4} xs={4} item p={1}>
              <Select fullWidth placeholder="first name" defaultValue="last name">
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value="first name">First Name</MenuItem>
                <MenuItem value="last name">Last Name</MenuItem>
                <MenuItem value="e-mail">E-mail</MenuItem>
                <MenuItem value="phone">Phone</MenuItem>
              </Select>
            </Grid>
            <Grid md={5} sm={8} xs={8} item p={1}>
              <TextField fullWidth />
            </Grid>
            <Grid md={2} sm={0} xs={0} item />
            <Grid md={2} sm={0} xs={0} item />
            <Grid md={3} sm={4} xs={4} item p={1}>
              <Select fullWidth placeholder="first name" defaultValue="e-mail">
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value="first name">First Name</MenuItem>
                <MenuItem value="last name">Last Name</MenuItem>
                <MenuItem value="e-mail">E-mail</MenuItem>
                <MenuItem value="phone">Phone</MenuItem>
              </Select>
            </Grid>
            <Grid md={5} sm={8} xs={8} item p={1}>
              <TextField fullWidth />
            </Grid>
            <Grid md={2} sm={0} xs={0} item />
            <Grid md={2} sm={0} xs={0} item />
            <Grid md={3} sm={4} xs={4} item p={1}>
              <Select fullWidth placeholder="first name" defaultValue="phone">
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                <MenuItem value="first name">First Name</MenuItem>
                <MenuItem value="last name">Last Name</MenuItem>
                <MenuItem value="e-mail">E-mail</MenuItem>
                <MenuItem value="phone">Phone</MenuItem>
              </Select>
            </Grid>
            <Grid md={5} sm={8} xs={8} item p={1}>
              <TextField fullWidth />
            </Grid>
            <Grid md={2} sm={0} xs={0} item />

            <Grid item md={12} sm={8} xs={8}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <Button
                  onClick={() => {
                    router.push('launch');
                  }}
                  variant="contained"
                  sx={{
                    mt: '20px',
                    py: 1.5,
                    width: { xs: '100%', sm: '100%', md: '37%' },
                  }}
                >
                  Continue
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
}
