import { Construct } from 'constructs';
import StatesStack from '../../stacks/App/States';
import EventRules, { EventType } from './EventRules';

interface EventBridgeProps {
  stateLambdas: StatesStack;
}

export class EventBridge extends Construct {
  public readonly eventRules: EventRules;

  constructor(scope: Construct, id: string, props: EventBridgeProps) {
    super(scope, id);

    this.eventRules = new EventRules(this, 'EventRules');

    // assign lambdas or step functions to events here?
    this.eventRules.addStepFunctionToEvent(
      props.stateLambdas.fetchCampaignsStatisticsState.state,
      EventType.DailyEvent
    );

    this.eventRules.addStepFunctionToEvent(
      props.stateLambdas.updateSharedAudiences.state,
      EventType.DailyEvent
    );

    this.eventRules.addStepFunctionToEvent(
      props.stateLambdas.updateStoresAudiences.state,
      EventType.DailyEvent
    );

    this.eventRules.addStepFunctionToEvent(
      props.stateLambdas.refreshStoresTokens.state,
      EventType.WeeklyEvent
    );
  }
}
