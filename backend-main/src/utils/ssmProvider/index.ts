import httpClient from '@utils/http-client';
import { SecretName, ParameterName } from './constants';
import { ParameterResponse, SecretsResponse } from './types';

/**
 * SSMProvider is responsible for communication with AWS Parameter and Secrets lambda extension.
 * It, basically, shoots a http requests to locally hosted API that extension provides in the lambda execution environment
 *
 * source: https://aws.amazon.com/blogs/compute/using-the-aws-parameter-and-secrets-lambda-extension-to-cache-parameters-and-secrets/
 */
export interface SsmProvider {
  getProperty: <Type>(
    propertyName: ParameterName,
    isJson?: boolean
  ) => Promise<string | Type | null>;
  getSecret: <Type>(
    secretName: SecretName | string,
    isJson?: boolean
  ) => Promise<string | Type | null>;
}

const parametersPath = '/systemsmanager/parameters/get/';
const secretsPath = '/secretsmanager/get';

let _client: SsmProvider;

export const getClient = (client?: SsmProvider) => {
  if (client) {
    return client;
  }

  if (!_client) {
    _client = ssmProviderFactory();
  }

  return _client;
};

function ssmProviderFactory(): SsmProvider {
  if (!process.env.AWS_SESSION_TOKEN) {
    throw new Error(
      'Missing AWS_SESSION_TOKEN! Make sure the SystemsManagerLayer is provided!'
    );
  }
  const options = {
    //  AWS Parameter and Secrets lambda extension hosts an API on localhost under port 2773.
    hostname: 'localhost',
    port: 2773,
    headers: {
      'X-Aws-Parameters-Secrets-Token': process.env.AWS_SESSION_TOKEN,
    },
  };

  const parseResults = function <Type>(results: string): Type | null {
    try {
      const result = JSON.parse(results);
      return result as Type;
    } catch (error) {
      console.log('SSMProvide: Failed to parse JSON!');
      return null;
    }
  };

  const getProperty = async function <Type = string>(
    propertyName: ParameterName,
    isJson?: boolean
  ): Promise<string | Type | null> {
    const url = `http://${options.hostname}:${
      options.port
    }${parametersPath}?name=${encodeURIComponent(propertyName)}`;

    const response = await httpClient.get<ParameterResponse>(url, {
      headers: options.headers,
    });

    if (!response.data.Parameter?.Value) {
      return null;
    }

    if (isJson) {
      return parseResults<Type>(response.data.Parameter.Value);
    }

    return response.data.Parameter.Value;
  };

  const getSecret = async function <Type = string>(
    secretName: SecretName | string,
    isJson?: boolean
  ) {
    const url = `http://${options.hostname}:${
      options.port
    }${secretsPath}?secretId=${encodeURIComponent(secretName)}`;

    const response = await httpClient.get<SecretsResponse>(url, {
      headers: options.headers,
    });

    if (!response.data.SecretString) {
      return null;
    }

    if (isJson) {
      return parseResults<Type>(response.data.SecretString);
    }

    return response.data.SecretString;
  };

  return {
    getProperty,
    getSecret,
  };
}
