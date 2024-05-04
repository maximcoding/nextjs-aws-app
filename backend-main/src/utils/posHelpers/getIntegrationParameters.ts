import { IntegrationParameters, IntegrationCallbacks } from './validators';
import { getClient } from '@utils/ssm-provider';

const DEFAULT_WEBSITE_REDIRECT_URL = 'https://app.rulrr.com';
// return to stores screen as we are unable to verify the origin of Clover connection (we are missing state param)
const DEFAULT_MOBILE_REDIRECT_MISSING_CODE =
  'rulrr://StoresSettings/CreateStore';

export const getIntegrationParameters = async (
  parameters: string,
  defaultCallbacks: IntegrationCallbacks,
  defaultWebsiteRedirectUrl: string = DEFAULT_WEBSITE_REDIRECT_URL,
  defaultMissingCodeCallback: string = DEFAULT_MOBILE_REDIRECT_MISSING_CODE
) => {
  try {
    const ssmProvider = getClient();

    const websiteRedirectUrl = await ssmProvider.getProperty<string>(
      'pos-integration-website-redirect-url'
    );

    const missingCodeCallback = await ssmProvider.getProperty<string>(
      'pos-integration-missing-code-callback'
    );

    const whitelistedCallbacks = await ssmProvider.getProperty<string[]>(
      'integrations-callbacks',
      true
    );

    if (!whitelistedCallbacks || typeof whitelistedCallbacks !== 'object') {
      throw new Error('Incorrect callbacks!');
    }

    try {
      const parsedParameters: IntegrationParameters = JSON.parse(parameters);

      return {
        code: parsedParameters.code,
        callbacks: {
          success: whitelistedCallbacks.includes(
            parsedParameters.callbacks.success
          )
            ? parsedParameters.callbacks.success
            : defaultCallbacks.success,
          error: whitelistedCallbacks.includes(parsedParameters.callbacks.error)
            ? parsedParameters.callbacks.error
            : defaultCallbacks.error,
          chooseLocation: whitelistedCallbacks.includes(
            parsedParameters.callbacks.chooseLocation || ''
          )
            ? parsedParameters.callbacks.chooseLocation
            : defaultCallbacks.chooseLocation,
        },
        websiteRedirectUrl: websiteRedirectUrl || defaultWebsiteRedirectUrl,
        missingCodeCallback: missingCodeCallback || defaultMissingCodeCallback,
      };
    } catch {
      console.warn('Parsing parameters failed - using default callbacks');

      return {
        code: parameters,
        callbacks: {
          success: defaultCallbacks.success,
          error: defaultCallbacks.error,
          chooseLocation: defaultCallbacks.chooseLocation,
        },
        websiteRedirectUrl: websiteRedirectUrl || defaultWebsiteRedirectUrl,
        missingCodeCallback: missingCodeCallback || defaultMissingCodeCallback,
      };
    }
  } catch (err) {
    console.log('Error: ', err);
    console.log('Fallback to legacy integration with POS');

    // fallback to legacy code
    return {
      code: parameters,
      callbacks: {
        success: defaultCallbacks.success,
        error: defaultCallbacks.error,
        chooseLocation: defaultCallbacks.chooseLocation,
      },
      websiteRedirectUrl: defaultWebsiteRedirectUrl,
      missingCodeCallback: defaultMissingCodeCallback,
    };
  }
};
