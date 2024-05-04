import { Rule, Schedule } from 'aws-cdk-lib/aws-events';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  addLambdaPermission,
  LambdaFunction,
  SfnStateMachine,
} from 'aws-cdk-lib/aws-events-targets';
import { IStateMachine } from 'aws-cdk-lib/aws-stepfunctions';
import { Role, ServicePrincipal } from 'aws-cdk-lib/aws-iam';
import { Duration } from 'aws-cdk-lib';

// move to AppConfig?
// Hour at which the daily routines will execute
const DAILY_EVENT_HOUR = '1';

export enum EventType {
  DailyEvent,
  WeeklyEvent,
}

export default class EventRules extends Construct {
  private runStepFunctionsRole: Role;

  private dailyRule: Rule;
  private weeklyRule: Rule;

  private eventRuleMap: { [key: string]: Rule };

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.dailyRule = new Rule(this, 'DailyRule', {
      schedule: Schedule.cron({
        minute: '0',
        hour: DAILY_EVENT_HOUR,
      }),
    });

    this.weeklyRule = new Rule(this, 'WeeklyRule', {
      schedule: Schedule.rate(Duration.days(7)),
    });

    this.runStepFunctionsRole = new Role(this, 'RunStepFunctionsRole', {
      assumedBy: new ServicePrincipal('events.amazonaws.com'),
    });

    this.eventRuleMap = {
      [EventType.DailyEvent]: this.dailyRule,
      [EventType.WeeklyEvent]: this.weeklyRule,
    };
  }

  private getRuleFromEvent(event: EventType) {
    const rule = this.eventRuleMap[event];

    if (!rule) {
      throw new Error(`Event not found: ${event}`);
    }

    return rule;
  }

  public addLambdaToEvent(lambdaFunction: IFunction, event: EventType) {
    const rule = this.getRuleFromEvent(event);

    rule.addTarget(new LambdaFunction(lambdaFunction));

    addLambdaPermission(rule, lambdaFunction);
  }

  public addStepFunctionToEvent(stepFunction: IStateMachine, event: EventType) {
    const rule = this.getRuleFromEvent(event);

    rule.addTarget(
      new SfnStateMachine(stepFunction, {
        role: this.runStepFunctionsRole,
      })
    );
  }
}
