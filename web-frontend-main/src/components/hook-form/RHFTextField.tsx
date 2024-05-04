// form
import { useFormContext, Controller } from 'react-hook-form';
// @mui
import { TextField, TextFieldProps } from '@mui/material';

// ----------------------------------------------------------------------

type Props = TextFieldProps & {
  name: string;
  readonly?: boolean;
};

export default function RHFTextField({ name, readonly = false, helperText, ...other }: Props) {
  const { control } = useFormContext();
  const getValue = (field: any) =>
    typeof field?.value === 'number' && field?.value === 0 ? '' : field?.value || '';

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          fullWidth
          value={getValue(field)}
          error={!!error}
          InputProps={{ readOnly: readonly }}
          helperText={error ? error?.message : helperText}
          {...other}
        />
      )}
    />
  );
}
