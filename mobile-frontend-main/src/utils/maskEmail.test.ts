import maskEmail from './maskEmail';

describe('maskEmail', () => {
  it.each([
    ['test@test.com', 't**t@t**t.com'],
    ['myverylongmail@thisislong.eu', 'm************l@t********g.eu'],
    ['abc@abc.com', 'a*c@a*c.com'],

    // less than 3 chars
    ['ab@cd.com', 'a*@c*.com'],
    ['a@b.com', '*@*.com'],
  ])('masks email %s to form %s', (email, expectedMaskedEmail) => {
    // when
    const maskedEmail = maskEmail(email);

    // then
    expect(maskedEmail).toEqual(expectedMaskedEmail);
  });
});
