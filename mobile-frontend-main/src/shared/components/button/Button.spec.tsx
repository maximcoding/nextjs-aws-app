import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import OpenInNewIcon from '../../../images/open-in-new.svg';
import Button, { ButtonProps, ButtonType } from './Button';

describe('Button component', () => {
  let mockOnPress: jest.Mock;
  let testProps: ButtonProps;

  beforeEach(() => {
    mockOnPress = jest.fn();
    testProps = {
      onPress: mockOnPress,
      title: 'Test Button',
      type: ButtonType.Default,
    };
  });

  describe('onPress', () => {
    it('should call onPress when the button is pressed', () => {
      const { getByText } = render(<Button {...testProps} />);

      fireEvent.press(getByText('Test Button'));

      expect(mockOnPress).toHaveBeenCalled();
    });

    it('should not call onPress when the button is disabled', () => {
      const { getByText } = render(<Button {...testProps} disabled={true} />);

      fireEvent.press(getByText('Test Button'));

      expect(mockOnPress).not.toHaveBeenCalled();
    });
  });

  describe('isLoading', () => {
    it('displays an ActivityIndicator when isLoading is true', () => {
      const { getByTestId } = render(
        <Button {...testProps} isLoading={true} />
      );

      expect(getByTestId('ActivityIndicator')).toBeTruthy();
    });

    it('should not display an ActivityIndicator when isLoading is false', () => {
      const { queryByTestId } = render(
        <Button {...testProps} isLoading={false} />
      );

      expect(queryByTestId('ActivityIndicator')).toBeNull();
    });

    it('displays the button title when isLoading is false', () => {
      const { getByText } = render(<Button {...testProps} isLoading={false} />);

      expect(getByText('Test Button')).toBeTruthy();
    });

    it('should not display the button title when isLoading is true', () => {
      const { queryByText } = render(
        <Button {...testProps} isLoading={true} />
      );

      expect(queryByText('Test Button')).toBeNull();
    });
  });

  describe('start & end icons', () => {
    const startIcon = <OpenInNewIcon testID="startIcon" />;
    const endIcon = <OpenInNewIcon testID="endIcon" />;

    it('renders correctly with startIcon', () => {
      const { getByTestId } = render(
        <Button
          onPress={() => null}
          title="Button with Start Icon"
          startIcon={startIcon}
        />
      );

      const startIconElement = getByTestId('startIcon');

      expect(startIconElement).toBeDefined();
    });

    it('renders correctly with endIcon', () => {
      const { getByTestId } = render(
        <Button
          onPress={() => null}
          title="Button with End Icon"
          endIcon={endIcon}
        />
      );

      const endIconElement = getByTestId('endIcon');

      expect(endIconElement).toBeDefined();
    });

    it('renders correctly with both startIcon and endIcon', () => {
      const { getByTestId } = render(
        <Button
          onPress={() => null}
          title="Button with Icons"
          startIcon={startIcon}
          endIcon={endIcon}
        />
      );

      const startIconElement = getByTestId('startIcon');
      const endIconElement = getByTestId('endIcon');

      expect(startIconElement).toBeDefined();
      expect(endIconElement).toBeDefined();
    });

    it('should not render startIcon when isLoading is true', () => {
      const { queryByTestId } = render(
        <Button
          onPress={() => null}
          title="Button with Start Icon"
          startIcon={startIcon}
          isLoading
        />
      );

      const startIconElement = queryByTestId('startIcon');

      expect(startIconElement).toBeNull();
    });

    it('should not render endIcon when isLoading is true', () => {
      const { queryByTestId } = render(
        <Button
          onPress={() => null}
          title="Button with End Icon"
          endIcon={endIcon}
          isLoading
        />
      );

      const endIconElement = queryByTestId('endIcon');

      expect(endIconElement).toBeNull();
    });

    it('should  render startIcon when disabled is true', () => {
      const { queryByTestId } = render(
        <Button
          onPress={() => null}
          title="Button with Start Icon"
          startIcon={startIcon}
          disabled
        />
      );

      const startIconElement = queryByTestId('startIcon');

      expect(startIconElement).toBeDefined();
    });

    it('should render endIcon when disabled is true', () => {
      const { queryByTestId } = render(
        <Button
          onPress={() => null}
          title="Button with End Icon"
          endIcon={endIcon}
          disabled
        />
      );

      const endIconElement = queryByTestId('endIcon');

      expect(endIconElement).toBeDefined();
    });
  });

  describe('Button component styles', () => {
    const onPressMock = jest.fn();
    const testTitle = 'Test Button';

    it('should render correctly for default button type', () => {
      const { getByText } = render(
        <Button
          onPress={onPressMock}
          title={testTitle}
          type={ButtonType.Default}
        />
      );

      expect(getByText(testTitle)).toBeDefined();
    });

    it('should render correctly for secondary button type', () => {
      const { getByText } = render(
        <Button
          onPress={onPressMock}
          title={testTitle}
          type={ButtonType.Secondary}
        />
      );

      expect(getByText(testTitle)).toBeDefined();
    });

    it('should render correctly for warning button type', () => {
      const { getByText } = render(
        <Button
          onPress={onPressMock}
          title={testTitle}
          type={ButtonType.Warning}
        />
      );

      expect(getByText(testTitle)).toBeDefined();
    });
  });

  describe('snapshot test', () => {
    it('renders correctly with default props', () => {
      const { toJSON } = render(
        <Button onPress={() => null} title="Default Button" />
      );

      expect(toJSON()).toMatchSnapshot();
    });

    it('renders correctly with secondary type', () => {
      const { toJSON } = render(
        <Button
          onPress={() => null}
          title="Secondary Button"
          type={ButtonType.Secondary}
        />
      );

      expect(toJSON()).toMatchSnapshot();
    });

    it('renders correctly with warning type', () => {
      const { toJSON } = render(
        <Button
          onPress={() => null}
          title="Warning Button"
          type={ButtonType.Warning}
        />
      );

      expect(toJSON()).toMatchSnapshot();
    });

    it('renders correctly when loading', () => {
      const { toJSON } = render(
        <Button onPress={() => null} title="Loading Button" isLoading />
      );

      expect(toJSON()).toMatchSnapshot();
    });

    it('renders correctly when disabled', () => {
      const { toJSON } = render(
        <Button onPress={() => null} title="Disabled Button" disabled />
      );

      expect(toJSON()).toMatchSnapshot();
    });

    it('renders correctly as a floating button', () => {
      const { toJSON } = render(
        <Button onPress={() => null} title="Floating Button" floating />
      );

      expect(toJSON()).toMatchSnapshot();
    });
  });
});
