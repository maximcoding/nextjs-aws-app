import { Construct } from 'constructs';
import {
  SystemManagerFunction,
  SystemManagerFunctionProps,
} from './SystemManagerFunction';

interface StripeFunctionProps extends SystemManagerFunctionProps {
  stripeAccessToken: string;
  stripeCampaignProductId: string;
}

export class StripeFunction extends SystemManagerFunction {
  constructor(scope: Construct, id: string, props: StripeFunctionProps) {
    super(scope, id, props);

    this.addEnvironment('STRIPE_ACCESS_TOKEN', props.stripeAccessToken);
    this.addEnvironment(
      'STRIPE_CAMPAIGN_PRODUCT_ID',
      props.stripeCampaignProductId
    );
  }
}
