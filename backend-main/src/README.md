# Backend SRC

## Purpose

We had to create a separate subproject for lambdas, so we can include Prisma ORM in the functions. Based upon [Prisma Lambda CDK](https://github.com/aws-samples/prisma-lambda-cdk)

## Prisma Migrations

When you want to modify prisma.schema, you can apply the changes with the following steps:

- run `docker-compose up`
- run `npx prisma migrate dev --name MIGRATION_NAME`
- deploy code to AWS
- run migration lambda `aws lambda invoke --function-name <Lambda ARM> response.json`
