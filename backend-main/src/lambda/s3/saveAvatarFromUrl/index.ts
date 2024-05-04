import { Context } from 'aws-lambda';
import httpClient from '@utils/http-client';
import ObjectID from 'bson-objectid';
import { getS3Client } from '@utils/s3-client';

type SaveAvatarFromUrlEvent = {
  arguments: {
    url: string;
  };
};

export const handler = async (
  event: SaveAvatarFromUrlEvent,
  context: Context
) => {
  console.log({ event, context });
  try {
    const url = event.arguments.url;
    const id = new ObjectID().toHexString();

    const response = await httpClient.get(url, { responseEncoding: 'base64' });
    const buffer = Buffer.from(response.data, 'base64');

    const client = getS3Client();
    await client.putObject({
      Key: `avatars/${id}.jpeg`,
      Body: buffer,
      ContentType: 'buffer',
    });

    return client.getUrl(`avatars/${id}.jpeg`);
  } catch (error) {
    console.error('CANNOT SAVE FACEBOOK AVATAR', {
      error,
    });
    return null;
  }
};
