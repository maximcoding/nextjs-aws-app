import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import SendResetPasswordCode from './SendResetPasswordCode';

jest.mock('../ResetPasswordContext', () => ({
  ResetPasswordProvider: () => null,
  useResetPassword: () => ({
    setEmail: jest.fn(),
    email: null,
    setOTP: jest.fn(),
    otp: null,
  }),
}));

describe('<SendResetPasswordCode />', () => {
  beforeEach(() => {
    render(<SendResetPasswordCode />);
  });

  it('shows error when email has a wrong format', async () => {
    // given
    fireEvent.changeText(
      screen.getByPlaceholderText('sendResetPasswordCode_email'),
      'invalidemailformat'
    );

    // when
    await act(() => {
      fireEvent.press(screen.getByText('sendResetPasswordCode_sendCode'));
    });

    // then
    expect(screen.getByTestId('inputErrorMark')).toBeTruthy();
    expect(screen.getByText('validation_emailInvalidFormat')).toBeTruthy();
  });
});
