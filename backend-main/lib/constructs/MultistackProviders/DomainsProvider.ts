import { Fn } from 'aws-cdk-lib';
import { Certificate, ICertificate } from 'aws-cdk-lib/aws-certificatemanager';
import { HostedZone, IHostedZone } from 'aws-cdk-lib/aws-route53';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';
import DomainsStack from '../../stacks/Domains';

export interface DomainsProviderProps {
  isDev: boolean;
}

export class DomainsProvider extends Construct {
  public readonly mainDomain: string;
  private readonly mainHostedZone: IHostedZone;

  public readonly restApiDomain: string;
  public readonly restApiCertificate: ICertificate;
  public readonly restApiHostedZone: IHostedZone;

  public readonly graphqlApiDomain: string;
  public readonly graphqlApiCertificate: ICertificate;
  public readonly graphqlApiHostedZone: IHostedZone;

  public readonly authFrontendDomain: string;
  public readonly authFrontendCertificate: ICertificate;
  public readonly authFrontendHostedZone: IHostedZone;

  public readonly authDomain?: string;
  public readonly authCertificate?: ICertificate;
  public readonly authHostedZone?: IHostedZone;

  constructor(scope: Construct, id: string, props: DomainsProviderProps) {
    super(scope, id);

    const { isDev } = props;

    this.mainDomain = StringParameter.valueFromLookup(
      this,
      DomainsStack.mainDomainOutput
    );

    this.mainHostedZone = HostedZone.fromLookup(this, 'MainHostedZone', {
      domainName: this.mainDomain,
    });

    // RestApi Imports
    this.restApiDomain = Fn.importValue(DomainsStack.restApiDomainUrlOutput);

    this.restApiCertificate = Certificate.fromCertificateArn(
      this,
      'RestApiCertificate',
      StringParameter.valueFromLookup(
        this,
        DomainsStack.restApiCertificateArnOutput
      )
    );

    this.restApiHostedZone = this.mainHostedZone;

    // GraphQL Imports
    this.graphqlApiDomain = Fn.importValue(
      DomainsStack.graphqlApiDomainUrlOutput
    );

    this.graphqlApiCertificate = Certificate.fromCertificateArn(
      this,
      'GraphqlApiCertificate',
      StringParameter.valueFromLookup(
        this,
        DomainsStack.graphqlApiCertificateArnOutput
      )
    );

    this.graphqlApiHostedZone = this.mainHostedZone;

    // AuthFrontend Outputs
    this.authFrontendDomain = StringParameter.valueFromLookup(
      this,
      DomainsStack.authFrontendDomainUrlOutput
    );

    this.authFrontendCertificate = Certificate.fromCertificateArn(
      this,
      'AuthFrontendCertificate',
      StringParameter.valueFromLookup(
        this,
        DomainsStack.authFrontendCertificateArnOutput
      )
    );

    this.authFrontendHostedZone = this.mainHostedZone;

    // Auth Outputs (optional!)
    if (!isDev) {
      this.authDomain = Fn.importValue(DomainsStack.authDomainUrlOutput);

      this.authCertificate = Certificate.fromCertificateArn(
        this,
        'AuthCertificate',
        StringParameter.valueFromLookup(
          this,
          DomainsStack.authCertificateArnOutput
        )
      );

      this.authHostedZone = this.mainHostedZone;
    }
  }
}
