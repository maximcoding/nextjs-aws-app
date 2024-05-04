import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  inputOTPBorderColor,
  inputOTPFocusedBackgroundColor,
  inputOTPFocusedBorderColor,
  inputOTPTextColor,
} from '../../../styles/colors';

interface InputOTPProps {
  value: string;
  onChange: (value: string) => void;
  codeLength?: number;
  setIsCodeProvided?: (isProvided: boolean) => void;
  testID?: string;
  dismissKeyboardAfterProviding?: boolean;
}

const InputOTP = ({
  value,
  onChange,
  codeLength = 6,
  setIsCodeProvided,
  testID,
  dismissKeyboardAfterProviding,
}: InputOTPProps) => {
  const inputRef = useRef<TextInput>(null);

  const [isInputFocused, setIsInputFocused] = useState<boolean>(false);

  const initInputBoxes = useMemo(
    () => new Array(codeLength).fill(0),
    [codeLength]
  );

  const handleOnPress = useCallback(() => {
    setIsInputFocused(true);
    inputRef.current?.focus();
  }, [setIsInputFocused, inputRef]);

  const handleBlur = useCallback(() => {
    setIsInputFocused(false);
  }, [setIsInputFocused]);

  const renderInputBox = useCallback(
    (_: unknown, index: number) => {
      const isCurrentBox = index === value.length;
      const isValueFullyProvided = value.length === codeLength;

      const isBoxFocused =
        (isInputFocused && isCurrentBox) || isValueFullyProvided;

      return (
        <View
          key={index}
          style={
            isBoxFocused
              ? { ...styles.inputBox, ...styles.focusedInputBox }
              : styles.inputBox
          }
        >
          <Text style={styles.inputBoxText}>{value[index] || ''}</Text>
        </View>
      );
    },
    [value, isInputFocused, codeLength]
  );

  useEffect(() => {
    const isCodeFullyProvided = value.length === codeLength;

    if (setIsCodeProvided) {
      setIsCodeProvided(isCodeFullyProvided);
    }

    if (dismissKeyboardAfterProviding && isCodeFullyProvided) {
      Keyboard.dismiss();
    }
  }, [
    setIsCodeProvided,
    value.length,
    codeLength,
    dismissKeyboardAfterProviding,
  ]);

  return (
    <View style={styles.container}>
      <Pressable style={styles.inputBoxesContainer} onPress={handleOnPress}>
        {initInputBoxes.map(renderInputBox)}
      </Pressable>
      <TextInput
        style={styles.inputHidden}
        value={value}
        onChangeText={onChange}
        maxLength={codeLength}
        ref={inputRef}
        onBlur={handleBlur}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="number-pad"
        testID={testID}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
  inputHidden: {
    position: 'absolute',
    opacity: 0,
  },
  inputBoxesContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  inputBox: {
    borderColor: inputOTPBorderColor,
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    minWidth: 50,
    height: 60,
  },
  focusedInputBox: {
    borderColor: inputOTPFocusedBorderColor,
    backgroundColor: inputOTPFocusedBackgroundColor,
  },
  inputBoxText: {
    fontSize: 30,
    fontFamily: 'Poppins-Light',
    textAlign: 'center',
    color: inputOTPTextColor,
  },
});

export default InputOTP;
