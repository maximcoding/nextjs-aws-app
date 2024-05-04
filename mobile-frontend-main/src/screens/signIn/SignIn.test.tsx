import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import SignIn from './SignIn';

jest.mock('../../shared/hooks/useAsyncStorage.hook', () => () => ({
  setItem: jest.fn(),
}));

describe('<SignIn />', () => {
  beforeEach(() => {
    render(<SignIn />);
    jest.resetAllMocks();
  });

  it('shows error when trying to sing in without typing credentials', async () => {
    // given

    // when
    await act(() => {
      fireEvent.press(screen.getByText('singIn_loginButton'));
    });

    // then
    expect(screen.getAllByTestId('inputErrorMark')).toHaveLength(2);
    expect(screen.getByText('validation_emailEmpty')).toBeTruthy();
    expect(screen.getByText('validation_passwordEmpty')).toBeTruthy();
  });

  it('shows error when email has a wrong format, but password is provided', async () => {
    // given
    fireEvent.changeText(
      screen.getByPlaceholderText('email'),
      'invalidemailformat'
    );
    fireEvent.changeText(screen.getByPlaceholderText('password'), 'pass');

    // when
    await act(() => {
      fireEvent.press(screen.getByText('singIn_loginButton'));
    });

    // then
    expect(screen.getByTestId('inputErrorMark')).toBeTruthy();
    expect(screen.getByText('validation_emailInvalidFormat')).toBeTruthy();
  });

  it('does not show any errors when credentials are provided', async () => {
    // given
    fireEvent.changeText(screen.getByPlaceholderText('email'), 'test@test.com');
    fireEvent.changeText(screen.getByPlaceholderText('password'), 'pass');

    // when
    await act(() => {
      fireEvent.press(screen.getByText('singIn_loginButton'));
    });

    // then
    expect(screen.queryByTestId('inputErrorMark')).toBeFalsy();
  });
});
