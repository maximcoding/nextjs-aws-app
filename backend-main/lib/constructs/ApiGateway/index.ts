import { Construct } from 'constructs';
import Lambdas from '../../stacks/App/Lambdas';
import RestApi from './RestApi';
import RestEndpoints from './RestEndpoints';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import StatesStack from '../../stacks/App/States';
import LambdaPolicies from '../Lambdas/LambdaPolicies';
import { DomainsProvider } from '../MultistackProviders/DomainsProvider';

interface ApiGatewayProps {
  domainsProvider: DomainsProvider;
  lambdas: Lambdas;
  lambdaPolicies: LambdaPolicies;
  states: StatesStack;
  isDev: boolean;
  vpc: IVpc;
  defaultSecurityGroup: ISecurityGroup;
}

export default class ApiGateway {
  readonly restApi: RestApi;
  readonly restEndpoints: RestEndpoints;

  constructor(scope: Construct, props: ApiGatewayProps) {
    this.restApi = new RestApi(scope, 'RestApi', {
      domainsProvider: props.domainsProvider,
      isDev: props.isDev,
    });

    this.restEndpoints = new RestEndpoints(scope, 'RestEndpoints', {
      restApi: this.restApi.api,
      squareLambdas: props.lambdas.squareLambdas,
      csrpLambdas: props.lambdas.csrpLambdas,
      stateLambdas: props.states,
      orderLambdas: props.lambdas.orderLambdas,
      consumerLambdas: props.lambdas.consumerLambdas,
      storeLambdas: props.lambdas.storeLambdas,
      campaignLambdas: props.lambdas.campaignLambdas,
      cloverLambdas: props.lambdas.cloverLambdas,
      legacyPosLambdas: props.lambdas.legacyPosLambdas,
      lambdaPolicies: props.lambdaPolicies,
      lambdaLayers: props.lambdas.lambdaLayers,
      socialLambdas: props.lambdas.socialLambdas,
      vpc: props.vpc,
      defaultSecurityGroup: props.defaultSecurityGroup,
    });
  }
}
