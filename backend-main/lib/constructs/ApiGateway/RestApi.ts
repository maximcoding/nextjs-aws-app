import { Construct } from 'constructs';
import {
  RestApi as CDKRestApi,
  EndpointType,
} from 'aws-cdk-lib/aws-apigateway';
import {
  PolicyDocument,
  PolicyStatement,
  AnyPrincipal,
  Effect,
} from 'aws-cdk-lib/aws-iam';
import { ARecord, RecordTarget } from 'aws-cdk-lib/aws-route53';
import { ApiGateway } from 'aws-cdk-lib/aws-route53-targets';

import { DomainsProvider } from '../MultistackProviders/DomainsProvider';

// source https://developer.squareup.com/docs/webhooks/overview#static-ip-address
const SQUARE_SANDBOX_IP = ['54.212.177.79', '107.20.218.8'];
const SQUARE_PRODUCTION_IP = ['54.245.1.154', '34.202.99.168'];

// https://stripe.com/docs/ips
// https://stripe.com/files/ips/ips_webhooks.json
const STRIPE_IP = [
  '3.18.12.63',
  '3.130.192.231',
  '13.235.14.237',
  '13.235.122.149',
  '18.211.135.69',
  '35.154.171.200',
  '52.15.183.38',
  '54.88.130.119',
  '54.88.130.237',
  '54.187.174.169',
  '54.187.205.235',
  '54.187.216.72',
];

interface RestApiProps {
  domainsProvider: DomainsProvider;
  isDev: boolean;
}

export default class RestApi extends Construct {
  public readonly api: CDKRestApi;

  constructor(context: Construct, id: string, props: RestApiProps) {
    super(context, id);

    const { domainsProvider, isDev } = props;

    const notificationsPolicy = new PolicyDocument({
      statements: [
        new PolicyStatement({
          actions: ['execute-api:Invoke'],
          principals: [new AnyPrincipal()],
          resources: ['arn:aws:execute-api:*:*:*/*/*'],
        }),
        // square only
        new PolicyStatement({
          effect: Effect.DENY,
          principals: [new AnyPrincipal()],
          actions: ['execute-api:Invoke'],
          resources: ['arn:aws:execute-api:*:*:*/*/POST/square/notification'],
          conditions: {
            NotIpAddress: {
              'aws:SourceIp': isDev ? SQUARE_SANDBOX_IP : SQUARE_PRODUCTION_IP,
            },
          },
        }),
        // stripe only
        new PolicyStatement({
          effect: Effect.DENY,
          principals: [new AnyPrincipal()],
          actions: ['execute-api:Invoke'],
          resources: ['arn:aws:execute-api:*:*:*/*/POST/stripe/notification'],
          conditions: {
            NotIpAddress: {
              'aws:SourceIp': STRIPE_IP,
            },
          },
        }),
      ],
    });

    this.api = new CDKRestApi(this, 'rest-api', {
      description: 'Rest API',
      deployOptions: {
        stageName: isDev ? 'dev' : 'prod',
      },
      domainName: {
        domainName: domainsProvider.restApiDomain,
        certificate: domainsProvider.restApiCertificate,
        basePath: 'v1',
        endpointType: EndpointType.EDGE,
      },
      defaultCorsPreflightOptions: {
        allowHeaders: [
          'Content-Type',
          'X-Amz-Date',
          'Authorization',
          'X-Api-Key',
        ],
        allowMethods: ['POST', 'PUT'],
        allowCredentials: true,
        allowOrigins: ['*'],
      },
      policy: notificationsPolicy,
    });

    new ARecord(this, 'RestDNS', {
      zone: domainsProvider.restApiHostedZone,
      target: RecordTarget.fromAlias(new ApiGateway(this.api)),
      recordName: domainsProvider.restApiDomain,
    });
  }
}
