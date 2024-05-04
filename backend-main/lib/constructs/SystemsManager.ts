import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';

// List of all required parameters
const requiredParametersList = [
  'campaign-commitment-options',
  'service-fee',
  'integrations-callbacks',
  'facebook-webhook-verification-token',
  'pos-integration-website-redirect-url',
  'pos-integration-missing-code-callback',
];

export class SystemsManager {
  constructor(scope: Construct) {
    // check parameters
    requiredParametersList.map((parameterName) => {
      const parameterValue = StringParameter.fromStringParameterName(
        scope,
        parameterName,
        parameterName
      );
      if (!parameterValue) {
        throw new Error(`Missing parameter ${parameterName}`);
      }
    });
  }
}
