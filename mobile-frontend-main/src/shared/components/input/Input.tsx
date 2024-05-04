import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import ErrorMark from '../../../images/input-error-mark.svg';
import SuccessMark from '../../../images/input-success-mark.svg';
import ShowHiddenIcon from '../../../images/show-hidden-icon.svg';
import {
  inputBorderColor,
  inputErrorTextColor,
  inputFocusBorderColor,
  inputHintTextColor,
  inputLabelTextColor,
  inputPlaceholderTextColor,
  inputShowPasswordActive,
  inputShowPasswordInactive,
} from '../../../styles/colors';

export enum InputType {
  Email = 'emailInput',
  Password = 'passwordInput',
}
interface InputProps {
  onChange: (value: string) => void;
  value: string;
  placeholder?: string;
  type?: InputType;
  onBlur: () => void;
  error?: string;
  showEndEditingMark?: boolean;
  style?: Record<string, string | number>;
  testID?: string;
  showPasswordPreview?: boolean;
  hint?: string;
  label?: string;
  disabled?: boolean;
  passwordVisible?: boolean;
}

const Input = ({
  onChange,
  value,
  placeholder,
  type,
  onBlur,
  error,
  style,
  testID,
  showPasswordPreview,
  showEndEditingMark,
  hint,
  label,
  disabled,
  passwordVisible,
}: InputProps) => {
  const [borderColor, setBorderColor] = useState<string>(inputBorderColor);
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(
    Boolean(passwordVisible)
  );
  const [isEditingFinished, setIsEditingFinished] = useState<boolean>(false);

  const additionalConfiguration: Partial<Record<string, string | boolean>> =
    useMemo(() => {
      switch (type) {
        case InputType.Email:
          return {
            autoCapitalize: 'none',
            autoCorrect: false,
            keyboardType: 'email-address',
          };
        case InputType.Password:
          return {
            autoCapitalize: 'none',
            autoCorrect: false,
            secureTextEntry: !isPasswordVisible,
          };
        default:
          return {};
      }
    }, [type, isPasswordVisible]);

  const canShowSuccessMark = useMemo(
    () => showEndEditingMark && isEditingFinished && !error && value,
    [showEndEditingMark, isEditingFinished, error, value]
  );

  const handleOnFocus = useCallback(() => {
    setBorderColor(inputFocusBorderColor);
  }, [setBorderColor]);

  const handleOnBlur = useCallback(() => {
    setBorderColor(inputBorderColor);
    onBlur();
  }, [setBorderColor, onBlur]);

  const handleShowPassword = useCallback(
    () => setIsPasswordVisible((isVisible: boolean) => !isVisible),
    [setIsPasswordVisible]
  );

  const handleOnEndEditing = useCallback(() => {
    setIsEditingFinished(true);
    onChange(value.trim());
  }, [setIsEditingFinished, onChange, value]);

  return (
    <View style={style}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={{ ...styles.container, borderColor }}>
        <TextInput
          style={styles.input}
          onChangeText={onChange}
          value={value}
          placeholder={placeholder}
          onBlur={handleOnBlur}
          onFocus={handleOnFocus}
          placeholderTextColor={inputPlaceholderTextColor}
          testID={testID}
          onEndEditing={handleOnEndEditing}
          editable={!disabled}
          {...additionalConfiguration}
        />
        {error && <ErrorMark testID="inputErrorMark" />}
        {canShowSuccessMark && <SuccessMark />}
        {type === InputType.Password && showPasswordPreview && (
          <Pressable style={styles.showPassword} onPress={handleShowPassword}>
            <ShowHiddenIcon
              fill={
                isPasswordVisible
                  ? inputShowPasswordActive
                  : inputShowPasswordInactive
              }
            />
          </Pressable>
        )}
      </View>
      {hint && <Text style={styles.hint}>{hint}</Text>}
      {error && <Text style={styles.errorMessage}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 50,
    borderWidth: 0.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    paddingRight: 10,
    fontFamily: 'Poppins-Light',
  },
  showPassword: {
    paddingLeft: 10,
  },
  errorMessage: {
    color: inputErrorTextColor,
    paddingLeft: 10,
    paddingBottom: 10,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  hint: {
    fontSize: 10,
    paddingLeft: 10,
    color: inputHintTextColor,
    paddingBottom: 10,
    fontFamily: 'Poppins-Light',
  },
  label: {
    fontSize: 10,
    paddingLeft: 5,
    paddingBottom: 10,
    color: inputLabelTextColor,
    fontFamily: 'Poppins-Regular',
  },
});

export default Input;
