import { Stack, Button, Typography, Box } from '@mui/material';
import { PATH_DOCS } from '@/src/routes/paths';
 
export default function NavDocs() {
  
  return (
    <Stack
      spacing={3}
      sx={{
        px: 5,
        pb: 5,
        mt: 10,
        width: 1,
        display: 'block',
        textAlign: 'center',
      }}
    >
      <Box component="img" src="/assets/illustrations/illustration_docs.svg" />

      <div>
        <Typography gutterBottom variant="subtitle1">
          {/* {docs.hi, ${user?.displayName}`} */}
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'pre-line' }}>
          {/* {`${translate('docs.description')}`} */}
        </Typography>
      </div>

      <Button href={PATH_DOCS.root} target="_blank" rel="noopener" variant="contained">
        {/* {`${translate('docs.documentation')}`} */}
      </Button>
    </Stack>
  );
}
