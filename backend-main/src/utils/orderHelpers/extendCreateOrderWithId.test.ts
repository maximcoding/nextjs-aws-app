import { OrderConversion } from '@utils/prisma';
import extendCreateOrderWithId from './extendCreateOrderWithId';

describe('extendCreateOrderWithId', () => {
  const orders = [
    {
      id: 'order-id-1',
      phoneNumber: '0-customer-1',
      remoteId: 'remote-id-1',
      storeId: 'store-id',
      consumerId: 'consumer-id-1',
      posType: 'unknown',
      price: '12000',
      currency: 'USD',
      createTime: new Date('2022-12-17'),
      conversion: OrderConversion.organic,
    },
  ];

  it('returns extended create order with id', () => {
    // given
    const createOrder = {
      remoteId: 'remote-id-1',
      storeId: 'store-id',
      consumerRemoteId: 'consumer-remote-id-1',
      posType: 'unknown',
      posData: {},
      price: '12000',
      currency: 'USD',
      createTime: new Date('2022-12-17'),
    };

    // when
    const result = extendCreateOrderWithId(createOrder, orders);

    // then
    expect(result).toEqual({
      id: 'order-id-1',
      remoteId: 'remote-id-1',
      storeId: 'store-id',
      consumerRemoteId: 'consumer-remote-id-1',
      consumerId: 'consumer-id-1',
      posType: 'unknown',
      posData: {},
      price: '12000',
      currency: 'USD',
      createTime: new Date('2022-12-17'),
      conversion: OrderConversion.organic,
    });
  });

  it('returns null if related order not found', () => {
    // given
    const createOrder = {
      remoteId: 'unknown',
      storeId: 'store-id',
      consumerRemoteId: 'consumer-remote-id-1',
      posType: 'unknown',
      posData: {},
      price: '12000',
      currency: 'USD',
      createTime: new Date('2022-12-17'),
    };

    // when
    const result = extendCreateOrderWithId(createOrder, orders);

    // then
    expect(result).toEqual(null);
  });
});
