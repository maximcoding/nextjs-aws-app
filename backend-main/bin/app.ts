#!/usr/bin/env node
import 'source-map-support/register';
import { App } from 'aws-cdk-lib';
import AppStack from '../lib/stacks/App/App';
import { EnvironmentType, getConfig } from './env';
import VpcStack from '../lib/stacks/Vpc';
import DatabasesStack from '../lib/stacks/Databases';
import DomainsStack from '../lib/stacks/Domains';
import S3BucketsStack from '../lib/stacks/S3Buckets';

const app = new App();

const config = getConfig(process.env.ENV);

const defaultRegion = config.region;

const stackProps = {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region:
      process.env.AWS_REGION ?? process.env.CDK_DEPLOY_REGION ?? defaultRegion,
  },
  config,
};

console.log('Region: ', stackProps.env.region);

const isDev = config.type === EnvironmentType.DEV;

new VpcStack(app, `${config.stackName}VpcStack`, stackProps);

new DatabasesStack(app, `${config.stackName}DatabasesStack`, {
  ...stackProps,
  isDev,
});

new S3BucketsStack(app, `${config.stackName}S3BucketsStack`, stackProps);

new DomainsStack(app, `${config.stackName}DomainsStack`, {
  ...stackProps,
  domainName: config.domainName,
  domain: config.domain,
  isDev,
});

new AppStack(app, config.stackName, {
  ...stackProps,
  isDev,
});
