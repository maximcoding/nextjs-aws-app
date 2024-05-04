import React, { useCallback, useState } from 'react';
import { Box, Button, Container, Grid } from '@mui/material';
import Iconify from 'src/components/iconify';
import { Upload } from 'src/components/upload';
import StepInfo from 'src/sections/@dashboard/createCampaign/components/stepInfo';
import XLSX from 'xlsx';
import { useRouter } from 'next/router';
import { PATH_DASHBOARD } from '@/src/routes/paths';

export default function UploadFile({ fileUpload }: any) {
  const [preview, setPreview] = useState(false);
  const router = useRouter();
  const [files, setFiles] = useState<(File | string)[]>([]);

  const handleDropMultiFile = useCallback(
    (acceptedFiles: File[]) => {
      setFiles([
        ...files,
        ...acceptedFiles.map((newFile) =>
          Object.assign(newFile, {
            preview: URL.createObjectURL(newFile),
          })
        ),
      ]);
    },
    [files]
  );

  const handleRemoveFile = (inputFile: File | string) => {
    const filesFiltered = files.filter((fileFiltered) => fileFiltered !== inputFile);
    setFiles(filesFiltered);
  };

  const handleRemoveAllFiles = () => {
    setFiles([]);
  };

  const [data, setData] = useState<Array<Array<string>> | null>(null);

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const reader = new FileReader();
    /* eslint-disable @typescript-eslint/no-shadow */
    reader.onload = function (event) {
      /* eslint-disable @typescript-eslint/no-shadow */
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

      setData(json);
    };
    reader.readAsArrayBuffer(file as Blob);
  }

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
      <Container maxWidth="lg">
        <Grid container display="flex" justifyContent="center">
          <StepInfo
            title={fileUpload?.uploadFileHeading}
            subtitle={fileUpload?.uploadFileDescriptionOne}
            subtitle2={fileUpload?.uploadFileDescriptionTwo}
          />

          <Grid container justifyContent="center" my={{ xs: '10px', sm: '20px', md: '40px' }}>
            <Grid item md={2} sm={3} xs={4} textAlign="center">
              <Iconify icon="bi:shop" width={45} color="success.main" />
            </Grid>
            <Grid item md={2} sm={3} xs={4} textAlign="center">
              <Iconify icon="material-symbols:double-arrow" width={45} color="success.main" />
            </Grid>
            <Grid item md={2} sm={3} xs={4} display="flex" justifyContent="center">
              <Box component="img" src="/logo/Favicon.png" width={20} />
            </Grid>
          </Grid>
          <Grid item md={12} sm={12} xs={12}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Upload
                sx={{
                  width: { xs: '100%', sm: '100%', md: '90%' },
                }}
                multiple
                thumbnail={preview}
                files={files}
                onDrop={handleDropMultiFile}
                onRemove={handleRemoveFile}
                onRemoveAll={handleRemoveAllFiles}
                onUpload={() => alert('ON UPLOAD')}
              />
            </Box>
          </Grid>

          <Grid item md={12} sm={12} xs={12}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Button
                onClick={() => {
                  router.push('fieldmapping');
                }}
                variant="contained"
                sx={{
                  my: '10px',
                  py: 1.5,
                  width: { xs: '100%', sm: '100%', md: '37%' },
                }}
              >
                Continue
              </Button>
            </Box>
          </Grid>
          <Grid item md={12} sm={12} xs={12}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Button
                onClick={() => {
                  router.push(PATH_DASHBOARD.createCampaign.launchCampaign);
                }}
                variant="outlined"
                sx={{
                  py: 1.5,
                  width: { xs: '100%', sm: '100%', md: '37%' },
                }}
              >
                Skip
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
