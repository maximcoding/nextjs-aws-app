import { z } from 'zod';

type GroupDetailsValidationMessages = {
  tooShort: string;
  tooLong: string;
};

const getSchema = (validationMessages: GroupDetailsValidationMessages) =>
  z.object({
    name: z
      .string()
      .min(3, validationMessages.tooShort)
      .max(20, validationMessages.tooLong),
  });

export default getSchema;
