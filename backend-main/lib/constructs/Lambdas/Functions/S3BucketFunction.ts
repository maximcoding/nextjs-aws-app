import {
  NodejsFunction,
  NodejsFunctionProps,
} from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { ILayerVersion } from 'aws-cdk-lib/aws-lambda';

interface S3BucketFunctionProps extends NodejsFunctionProps {
  bucketRegion: string;
  bucket: IBucket;
  readAccess?: boolean;
  writeAccess?: boolean;
  putAccess?: boolean;
  accessSystemManagerPolicy?: Policy;
  systemManagerLayer?: ILayerVersion;
}

export class S3BucketFunction extends NodejsFunction {
  constructor(scope: Construct, id: string, props: S3BucketFunctionProps) {
    const layers =
      props.systemManagerLayer && props.accessSystemManagerPolicy
        ? [...(props.layers || []), props.systemManagerLayer]
        : [];

    super(scope, id, {
      ...props,
      layers,
    });

    this.addEnvironment('BUCKET_REGION', props.bucketRegion);
    this.addEnvironment('BUCKET_NAME', props.bucket.bucketName);

    if (props.readAccess) {
      props.bucket.grantRead(this);
    }

    if (props.writeAccess) {
      props.bucket.grantWrite(this);
    }

    if (props.putAccess) {
      props.bucket.grantPut(this);
    }

    if (props.systemManagerLayer && props.accessSystemManagerPolicy) {
      this.role?.attachInlinePolicy(props.accessSystemManagerPolicy);
    }
  }
}
