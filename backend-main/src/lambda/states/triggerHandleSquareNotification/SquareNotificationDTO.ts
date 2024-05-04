import { EventType } from '@utils/square-client';

export type SquareNotificationBody<T> = {
  merchant_id: string;
  type: EventType;
  event_id: string;
  data: {
    type: string;
    id: string;
    object: T;
  };
};
