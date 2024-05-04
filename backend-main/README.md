# Rulrr - AWS Serverless Backend

A fullstack serverless app consists of a backend built with AWS cloud resources, and desktop and mobile frontends built with React and React Native.

# AWS Services used

- AWS CDK
- AWS Amplify
- AWS Cognito
- AWS AppSync
- AWS Lambda
- AWS DynamoDB

# Application Architecture

The backend application is a serverless application, consisting in an Amplify app, a cognito user pool and identity pool, an AppSync endpoint with two data sources, User and Order.

The client applications (hosted on different GitHub repos) will use Amplify libraries to connect to the backend. And will be hosted using Amplify.

# Application Deployment

## 1. Install and configure project dependencies

- Download and install Node.js 10.13.0 or later. https://nodejs.org/en/download/
- Download and install AWS CLI. https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
- Configure AWS CLI using `aws configure`. Provide your AWS access key ID, secret access key, and default region when prompted.
- Install TypeScript 2.7 or late using `npm -g install typescript`.
- Install AWS CDK using `npm install -g aws-cdk`.

## 2. Build and deploy the backend app

- Download the source code using `git clone`.
- Download the project packages and it's dependencies using `npm i --legacy-peer-deps`
- Deploy the backend resources to AWS using `npm run deploy<region>`.


## 3. Build and deploy the frontend apps

The client projects uses AWS Amplify and Git-based workflow for deploying and hosting the web applications.

\*A GitHub developer token has been generated and stored in AWS Secrets Manager.

# Testing

## Unit Tests

While working on tests, we decided that mocking the database and prisma engine is creating a huge gap in the tests coverage. So, unit tests are working on the dockerized database.

Testing process is separated into multiple phases:

- **Setup** through script `./tests/setup_tests.js` that generates ssh key for mongo instance to use, and executes docker-compose (with a short sleep to wait for the initialization)

- **Execution** via `jest` engine, with a parameter to enhance process environment with required data (e.g. database configuration)

- **Teardown** that simply kills the docker container and drops all data

While developing tests, mind a couple of rules:

- Manage closely database connections. Close them when tests set finished its job to avoid conflicts.

- Remember that data in database stays there until the teardown. Try to randomize payload to avoid interactions between tests.

# Zod usage

We introduced a [zod](https://github.com/colinhacks/zod) library to provide validation and types. Usually we keep them in the files called `validation.ts`. Usage:

```ts
// validations.ts
export const User = z.object({
  name: z.string().min(1),
  age: z.number().optional().nullable(),
});

export type User = z.infer<typeof User>;

// index.ts
import { User } from './validation';

export const handler = function (user: User) {
  try {
    // may throw an error
    User.parse(user);
  } catch (err) {
    // handle error
  }
};
```

# OAuth Callbacks

Since our infrastructure supports oAuth authentication, we had to define callbacks that our application can redirect users to. They are defined in `UserManagement.ts` file (look for `callbackUrls`).

# Accessing MongoDB instance in Atlas

For the time of the development, we've setup two clusters in the MongoDB Atlas service. To access them, we have to whitelist IP
that our lambdas are going to use. You can get the values from the VPC Manager -> NAT Gateways.

![NAT Gateways panel](./resources/nat-gateways.png)

You can whitelist IP in the Network Access panel in Mongo Atlas

![Network Access](./resources/network-access.png)

# Directory structure

## `./lib`

This directory contains all the infrastructure code that transforms into configuration files.

Components there are separated depending on the resource they are creating (e.g. lambda construct should be in `/Lambdas` directory, state machine in `/States`, etc.)

## `./src`

Here we store the code that works in the application runtime; mainly lambdas. It also contains a directory `utils` where code shared between lambdas is stored (e.g. `facebookClient`, `prismaClient`). Every element in the `./src` directory is a separate package managed by [turborepo](https://turborepo.org/)

# ApiGateway vs AppSync

AWS gives a couple of ways to access its resources to outside world. We chose to use ApiGateway for any external calls (e.g. notifications, oauth) and AppSync for "internal" calls with mobile applications.

## AppSync

AppSync uses graphQl as an interface. Schema can be found in [/graphql/schema.graphql](./graphql/schema.graphql). All queries and mutations are using cognito session as a way of authorisation.

## ApiGateway

ApiGateway limits the access to the endpoins by whitelisting the IPs. We expect to get requests from specific providers (e.g. square, clover, facebook).

# Lambdas

Lambdas have two components. A code that can be found in `/src/lambdas` directory, and constructs in `/lib/constructs/Lambdas`. They are segregated by domain.

Every lambda should be responsible for a single domain operation. To connect multiple operations together, we are using StepFunctions with state machines

## Functions

As lambdas can have multiple purposes, they also can require different set of privileges and/or environmental variables. If there is a redundant type of lambda (e.g. lambda that connects to database, lambda that uses facebook api), we can extract the "setup" to the separate construct in `/lib/constructs/Lambdas/Functions`. Try to avoid giving too many privileges to a single lambda.

## Trigger lambdas

Lambdas that are stored under `./src/lambdas/states` are responsible for triggering the State Machine and preparation of the response. Depending if executed state machine was synchronous or not, it can include a result of it in the payload.

## Handlers

Every lambda file should export a function called handler. If this function is asynchronous, you can either return the result, or simple call `callback` method that is provided as a function parameters. If this function is synchronous **you must** call `callback` method, otherwise the lambda won't return any data.

As a first parameter, lambda accepts an Event. Event shape can differ, but we decided that it should **always** contain a property `arguments`. Inside this property you should store all lambda arguments.

Reason for that is, when GraphQL AppSync calls a lambda, it passes its arguments like that. Since defining an arguments transformer is a bit problematic, we decided that we will adopt this form. In step function it is way easier to define/transform lambda payload.

You may also notice that some lambdas contains a fourth parameter, usually some sort of client. This parameter is only used as a DI for tests.

```js
export const handler = async (event, callback, context, client) => {
  try {
    const {
      arguments: { parameter1, parameter2 },
    } = event;

    return parameter1;
    // callback(null, parameter1);
  } catch (error) {
    // some sort of error handling?
    console.log(error);
    callback(error, event);
  }
};
```

## Lambda layers

Most of the packages in the `@utils` directory are used in multiple lambdas. When lambdas are build, code of those packages is bundled, resulting in bigger lambda size. Also, every single change in the util will rebuild and republish the lambdas that are dependant.

To solve above issues, we can use lambda layers. They are a separate lambdas, that are included to the lambda process and the file system. To use them, first we have to specify the lambda layer construct in the `/lib/constructs/Lambdas/Layers`. The source of the lambda layer **must be BUILD and BUNDLED** before deployment (CDK bundles lambdas automatically, but not lambda layers). Preferable, in `/layersDist` directory.

To build lambda layer, just include a `build` script inside the `package.json`. To bundle the code, you can use `esbuild`

Example:

```
{
  "scripts": {
    //
    "build": "esbuild <fileName>.ts --outdir='../../../../layersDist/<name>/nodejs/' --bundle --platform=node --target=es2022 --loader:.ts=ts"
  }
}
```

Layers source code is stored in `/src/layers` and theirs package name starts with `@layers/<name>`

To use it, you need to import it in lambda like that:

```js
import testLayer from '/opt/<package directory>';

console.log(testLayer);
```

Every layer is thrown to the `/opt/` directory when lambda starts, that's why the bundle resulting file name must be identifiable (so please avoid `index.js`)

## Error handling

If lambda throw an error, we should use one of the `ErrorCode` object available in the `@utils/errors`. This error code should be propagated into the final response, so the client application can transform it into meaningful message.

```js
import { ErrorCode } from '@utils/errors';

// ...

throw new Error(ErrorCode.MISSING_FACEBOOK_PAGE);
```

If trigger function is used to return the data, we have to use `handleStepFunctionOutput` from `@utils/step-functions` and pass the output there. This method will either return an output (`JSON.parse`'d) or rethrow an error, if error was detected in the output (or output couldn't be parsed).

```js
import { handleStepFunctionOutput } from '@utils/step-functions';

// ...
const result = await stepfunctions
  .startSyncExecution({
    stateMachineArn,
    input: JSON.stringify({
      input,
      originalEvent: event,
    }),
  })
  .promise();

// it will throw error, if error in input was detected
try {
  const output = handleStepFunctionOutput(result);
} catch (error) {
  // error will have the same message, as error thrown by lambda in the StepFunctions
  console.log('Error while executing step functions: ', error.message);
  callback(error, null);
}
```

## Build

CDK bundles lambdas on its own while deploying. The reason we are running a TSC command is just to catch potential type errors beforehand. But some utils requires an operation before it can be build (e.g. prisma or lambda layers). Such libraries should have a `build` script in its `package.json`.

Please do not include `build: tsc` script in lambdas. Typescript configuration file is shared between all lambdas from root, so every TSC command would compile ALL lambdas. As mentioned above, we are not using the result of compilation at all.

# ECS and Fargate

We use ECS tasks for some operations processing huge amount of data, that would overflow step functions maximum number of events.
ECS tasks use Docker images to execute the logic, and we can run those tasks inside step functions.
Fargate is a serverless solution for running containers.

### How to create a new task?

Create a new directory inside `/src/containers` - this directory should have a `Dockerfile` (example below) and a build command:

`Dockerfile`:

```docker
    FROM --platform=linux/amd64 node:18-alpine
    COPY . .
    CMD ["node", "index.js"]
```

`package.json`:

```json
{
  "scripts": {
    "build:bundle": "esbuild index.ts --outdir='../../../containersDist/<name>/' --bundle --platform=node --target=es2022 --loader:.ts=ts",
    "build:docker": "cp Dockerfile ../../../containersDist/<name>/",
    "build:prisma": "cp ../../utils/prisma/schema.prisma ../../../containersDist/<name>/; cp ../../../node_modules/prisma/libquery_engine-linux-musl-openssl-3.0.x.so.node ../../../containersDist/<name>/",
    "build": "npm run build:bundle; npm run build:docker; npm run build:prisma"
  }
}
```

The build command bundles all dependencies and builds a single file inside the `containersDist/<name>` directory, and also copies`Dockerfile`, `schema.prisma` and prisma driver to the same directory.
This directory will be later used to point the image source for AWS.

Specify a new container for the task definition and a new run task step inside `/lib/constructs/ECS/index.ts`. The run task step will be used in step functions.

For the container definition you can specify the container image using `ContainerImage.fromAsset('containerDist/<name>')` to point to the bundle that was created in step 1.

For run task step you can specify env variables (also using `JsonPath`), which will be passed to the image.

The image will be build and send to registry during the deployment process.

# Systems Manager

To store a configuration parameters that can be changed while the application is running, without forcing all CDK resources to reload, we can use Parameters Store from Systems Manager service.

To retrieve the data from SSM (Systems Manager), we have a utility script called SSMProvider. It uses the AWS Parameter and Secrets lambda extension to retrieve dynamically parameters and secrets.

SSMProvider requires a layer with that extension inside the lambda (see `SystemManagerFunction.ts` or `/lib/constructs/Lambdas/Layers/index.ts`)

# Step Functions

To orchestrate flow through multiple lambdas, we are using StepFunctions. Those components can contain multiple conditions and aggregate results in the state.

## Express vs Standard

There are two kinds of State Machines. `Standard` that are asynchronous and can be tracked in the AWS panel, and `Express` that are synchronous, but their progress can be only tracked in the cloud logs.

## Flow

Usually, step functions are triggered by lambdas, and depending if they are asynchronous or not, return the result of the computation

![Step functions flow](./resources/step-functions-flow.png)

# Multistack

To keep AWS limits in check, and ease out the release process, we should split application to multiple stacks. There are going to be two types of stacks:

- infrastructural stacks containing resources that should not change too often, and are going to be used in other stacks (databases, domains, VPC)

- functional stacks that will contain set of functionalities, that are going to be separated from others

Reasons why we should consider multistack:

- alternative nested stacks are always redeployed when main stacks deploys
- there is a limit of 500 resources per stack
- every stack should has its own VPC, as the have limit of resources that can be connected to single VPC (255 resources)
- when too many resources are deploying at once, deployment gets unstable and fails

## Sharing resources between stack

When you want to share resources between stacks, there are couple of things you should be aware of. On default, if you pass those resources via contructors in the code, CDK will create a reference connection.

Reference is really hard to get rid of, as if you try to remove or replace it, CDK will throw an error mentioning that chnaged resource is in use by other stack.

To mitigate this issue, we can use:

- CfnOutput that basically exports a string from the stack and allows another stack to import it.

```js
// Example output stack
import { CfnOutput } from 'aws-cdk-lib';

const lambda = new Function(/* props*/);

new CfnOutput(this, 'Outputed lambda', {
  exportName: 'outputedLambda',
  value: lambda.functionArn,
});

// Example import stack
import { Fn } from 'aws-cdk-lib';

const importedLambdaArn = Fn.importValue('outputedLambda');

const importedLambda = Function.fromFunctionArn(importedLambdaArn);
```

- SSM Parameters should be used in case of some resources (like VPC), as they can't be dummiefied during the deployment synthesize

```js
// Example output stack
import { StringParameter } from 'aws-cdk-lib/aws-ssm';

const vpc = new Vpc(/* props*/);

new StringParameter(this, 'OutputedVpc', {
  parameterName: 'mainVpc',
  stringValue: vpc.vpcId,
});

// Example import stack
import { StringParameter } from 'aws-cdk-lib/aws-ssm';

const importedVpcId = StringParameter.valueFromLookup(this, 'mainVpc');

const importedVpc = Vpc.fromLookup(this, 'MainVpc', {
  vpcId: importedVpcId,
});
```

## Multistack Providers

To ease out the process of importing shareable resources between stacks, we've introduced Multistack Providers. They will automatically try to import a given resource after initialisation and give an option to use it.

```js
import { VpcProvider } from '/lib/constructs/MultistackProviders/VpcProvider';

const vpcProvider = new VpcProvider(this, 'VpcProvider');

vpcProvider.mainVpc;
vpcProvider.prismaSecurityGroup;
```

# Troubleshooting

## HandlerErrorCode: NotStabilized

When many resources are being uploaded at once (usually during the initial deployment), CDK tends to throw such error:

```
Resource handler returned message: "Lambda function RulrrApiStackDev-LambdasN-SquareLambdasgetLocation-EtNvMOJNkC2P reached terminal FAILED state due to InternalError(An internal error occurred. Please try again.) and failed to stabilize" (RequestToken: ac50e2e4-8531-7692-30a9-3f7ecfdbb3bf, HandlerErrorCode: NotStabilized)
```

It happens because too many resources are using EC2 (CDK resources are being kept in EC2 after publish but before application to stack).

Best solution - split stack to many smaller stacks to avoid this issue.

Workaround - split the deployment to smaller changes. Comment out all the resources and slowly uncomment - deploy them into the stack

## Export cannot be deleted

If you are trying to remove a stack and you are receiving this error:

```
Export RulrrApiStackDevECSStack:ExportsOutputFnGetAttECSTasksRunGetCloverDataTaskSecurityGroupAB08A582GroupId0449E060 cannot be deleted as it is in use by RulrrApiStackDevStatesStack
```

It means that in the current stack there is a resource that was imported via reference into another stack. We should avoid such situations at all costs (see section **Multistack**)

But if it happens, there are two options:

- remove that resource from the depending stack, deploy it and then deploy the original stack.

- if anything else fails, you have to manually remove a resource from the cloudformation stack configuration. More information on it here: (https://rulrr.atlassian.net/wiki/spaces/~62c3ff4d5f45f3d3b7b67e78/pages/28278786/Adjust+stack+manually+via+CloudFormation)[https://rulrr.atlassian.net/wiki/spaces/~62c3ff4d5f45f3d3b7b67e78/pages/28278786/Adjust+stack+manually+via+CloudFormation]
