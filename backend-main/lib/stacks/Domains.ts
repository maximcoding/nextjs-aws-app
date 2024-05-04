import { Construct } from 'constructs';

import {
  DnsValidatedCertificate,
  ICertificate,
} from 'aws-cdk-lib/aws-certificatemanager';
import { HostedZone, IHostedZone } from 'aws-cdk-lib/aws-route53';
import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';

type DomainsStackProps = StackProps & {
  domainName: string;
  domain: string;
  isDev: boolean;
};

export interface CertifiedDomain {
  domain: string;
  certificate: ICertificate;
  hostedZone: IHostedZone;
}

export interface CertifiedDomains {
  auth?: CertifiedDomain;
  web: CertifiedDomain;
  rest: CertifiedDomain;
  graphQl: CertifiedDomain;
  authFrontend: CertifiedDomain;
}

export default class DomainsStack extends Stack {
  private readonly certifiedDomains: CertifiedDomains;

  static mainDomainOutput = 'MainDomainOutput';

  static restApiDomainUrlOutput = 'RestApiDomainUrlOutput';
  static restApiCertificateArnOutput = 'RestApiCertificateArnOutput';

  static graphqlApiDomainUrlOutput = 'GraphqlApiDomainUrlOutput';
  static graphqlApiCertificateArnOutput = 'GraphqlApiCertificateArnOutput';

  static authDomainUrlOutput = 'AuthDomainUrlOutput';
  static authCertificateArnOutput = 'AuthCertificateArnOutput';

  static authFrontendDomainUrlOutput = 'AuthFrontendDomainUrlOutput';
  static authFrontendCertificateArnOutput = 'AuthFrontendCertificateArnOutput';

  constructor(scope: Construct, id: string, props: DomainsStackProps) {
    super(scope, id, props);

    const { domainName, domain, isDev } = props;

    const hostedZone = HostedZone.fromLookup(this, 'HostedZone', {
      domainName,
    });

    /*
    auth certificate MUST BE generated for region us-east-1
    src: https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-add-custom-domain.html#:~:text=your%20custom%20domain.-,Before%20you%20begin,-Before%20you%20can
    */
    const websiteCertificate = new DnsValidatedCertificate(
      this,
      `WebsiteCertificate${isDev ? 'Dev' : ''}`,
      {
        domainName: `*.${domain}`,
        hostedZone: hostedZone,
        region: 'us-east-1',
      }
    );

    this.certifiedDomains = {
      web: {
        domain: domain,
        certificate: websiteCertificate,
        hostedZone,
      },
      rest: {
        domain: `rest.${domain}`,
        certificate: websiteCertificate,
        hostedZone,
      },
      graphQl: {
        domain: `api.${domain}`,
        certificate: websiteCertificate,
        hostedZone,
      },
      authFrontend: {
        domain: `connect.${domain}`,
        certificate: websiteCertificate,
        hostedZone,
      },
    };

    if (!isDev) {
      const authSubdomain = `auth.${domain}`;

      this.certifiedDomains.auth = {
        domain: authSubdomain,
        certificate: websiteCertificate,
        hostedZone,
      };
    }

    // RestApi Outputs
    new StringParameter(this, 'MainDomainOutput', {
      parameterName: DomainsStack.mainDomainOutput,
      stringValue: domainName,
    });

    new CfnOutput(this, 'RestApiDomainUrlOutput', {
      exportName: DomainsStack.restApiDomainUrlOutput,
      value: this.certifiedDomains.rest.domain,
    });

    new StringParameter(this, 'RestApiCertificateOutput', {
      parameterName: DomainsStack.restApiCertificateArnOutput,
      stringValue: this.certifiedDomains.rest.certificate.certificateArn,
    });

    // GraphQL Outputs
    new StringParameter(this, 'GraphqlApiDomainUrlOutput', {
      parameterName: DomainsStack.graphqlApiDomainUrlOutput,
      stringValue: this.certifiedDomains.graphQl.domain,
    });

    new StringParameter(this, 'GraphqlApiCertificateArnOutput', {
      parameterName: DomainsStack.graphqlApiCertificateArnOutput,
      stringValue: this.certifiedDomains.graphQl.certificate.certificateArn,
    });

    // AuthFrontend Outputs
    // must be a string parameter
    new StringParameter(this, 'AuthFrontendDomainUrlOutput', {
      parameterName: DomainsStack.authFrontendDomainUrlOutput,
      stringValue: this.certifiedDomains.authFrontend.domain,
    });

    new StringParameter(this, 'AuthFrontendCertificateArnOutput', {
      parameterName: DomainsStack.authFrontendCertificateArnOutput,
      stringValue:
        this.certifiedDomains.authFrontend.certificate.certificateArn,
    });

    // Auth Outputs (optional!)
    if (!isDev) {
      new CfnOutput(this, 'AuthDomainUrlOutput', {
        exportName: DomainsStack.authDomainUrlOutput,
        value: this.certifiedDomains.auth?.domain || '',
      });

      new StringParameter(this, 'AuthCertificateArnOutput', {
        parameterName: DomainsStack.authCertificateArnOutput,
        stringValue:
          this.certifiedDomains.auth?.certificate.certificateArn || '',
      });
    }
  }
}
