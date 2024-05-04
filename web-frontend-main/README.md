<!-- ## USING YARN (Recommend)

- yarn install
- yarn dev

## USING NPM

- npm i OR npm i --legacy-peer-deps
- npm run dev -->
# rulrr

rulrr is a Next.js project that helps users manage users local stores.

## Installation

To get started with rulrr, you can either use [Yarn](https://yarnpkg.com/) or [npm](https://www.npmjs.com/) as your package manager.

 ## USING YARN (Recommend)

1. Clone the repository to your local machine.
2. In the project directory, run `yarn install` to install the project dependencies.
3. Once the dependencies have finished installing, run `yarn dev` to start the development server.

Here are the commands to install and run the project using Yarn:

  - git clone https://github.com/rulrr/web-frontend.git
  - cd web-frontend
  - yarn install
  - yarn dev

 

## USING NPM


1. Clone the repository to your local machine.
2. In the project directory, run `npm install` to install the project dependencies.
3. Once the dependencies have finished installing, run `npm run dev` to start the development server.

Here are the commands to install and run the project using npm:

 - git clone https://github.com/rulrr/web-frontend.git
 - cd web-frontend
 - npm install
 - npm run dev

 
## Usage

Environment Variables
To run this project, you will need to set the following environment variables in your .env file:

- NEXT_PUBLIC_APP_ENV='xxxx'
- NEXT_PUBLIC_AWS_APPSYNC_GRAPHQL_ENDPOINT='https://xxxx'
- NEXT_PUBLIC_AWS_APPSYNC_REGION='xx-xxxx-x'
- NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID='xxxx'
- NEXT_PUBLIC_AWS_COGNITO_REGION='xxxx'
- NEXT_PUBLIC_AWS_PROJECT_REGION='xxxx'
- NEXT_PUBLIC_AWS_USER_POOLS_ID='xxxx'
- NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID='xxxx'
- NEXT_PUBLIC_CONTENTFUL_ACCESS_KEY='xxxx'
- NEXT_PUBLIC_CONTENTFUL_SPACE_ID='xxxx'

To run the development server, use the following command:

yarn dev
 

This will start the development server at `http://localhost:8081`.

To build the production version of the app, use the following command:

- yarn build



This will generate an optimized build of the app in the `build` directory.

To start the production server, use the following command:

 - yarn start
 

This will start the server on `http://localhost:8081`.

## Contributing

We welcome contributions to rulrr! To contribute, please follow these steps:


1. Clone your forked repository to your local machine.
2. Create a new branch for your changes: `git checkout -b my-new-branch`
3. Make your changes, and commit them with descriptive commit messages.
4. Push your changes : `git push origin my-new-branch`
5. Submit a pull request from your branch to this repository.

Please ensure that your code adheres to the existing coding standards, and that any new features or changes are covered by tests. We also ask that you update the documentation as necessary.
