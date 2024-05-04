import { z } from 'zod';

type ValidationMessages = {
  campaignNameEmpty: string;
};

const getSchema = (validationMessages: ValidationMessages) =>
  z.object({
    campaignName: z
      .string()
      .min(1, { message: validationMessages.campaignNameEmpty }),
  });

export default getSchema;
