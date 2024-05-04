import React, { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import Button from '../../shared/components/button/Button';
import InputOTP from '../../shared/components/inputOTP/InputOTP';
import Link from '../../shared/components/link/Link';
import withKeyboardDismisser from '../../shared/components/withKeyboardDismisser/withKeyboardDismisser';
import { useTranslation } from '../../shared/context/TranslationContext';
import useTimer from '../../shared/hooks/useTimer.hook';
import {
  verifyOTPCanResendTextColor,
  verifyOTPCanResentTimerTextColor,
  verifyOTPChangeEmailTextColor,
  verifyOTPErrorTextColor,
  verifyOTPHeaderTextColor,
  verifyOTPResendCodeActionDisabledTextColor,
  verifyOTPResendCodeActionTextColor,
  verifyOTPResendCodeTextColor,
  verifyOTPTextColor,
  verifyOTPToEmailTextColor,
} from '../../styles/colors';
import { TranslationId } from '../../types/translations';
import maskEmail from '../../utils/maskEmail';

type FormData = {
  code: string;
};

interface VerifyOTPProps {
  email: string;
  code?: string | null;
  onResendCode: (email: string) => Promise<void>;
  onVerify: (code: string) => Promise<void>;
  isLoading?: boolean;
  resendTimerDuration?: number;
  verifyButtonText?: TranslationId;
  errorMessage?: TranslationId | null;
  codeExpirationTime?: string;
  onChangeEmail?: () => void;
  testID?: string;
}

const VerifyOTP = ({
  email,
  code,
  onResendCode,
  onVerify,
  isLoading,
  resendTimerDuration = 60,
  verifyButtonText,
  errorMessage,
  codeExpirationTime,
  onChangeEmail,
  testID,
}: VerifyOTPProps) => {
  const { translate } = useTranslation();
  const { Timer, startTimer, hasTimerFinished } = useTimer();
  const { control, handleSubmit } = useForm<FormData>({
    defaultValues: { code: code || '' },
  });

  const [isCodeProvided, setIsCodeProvided] = useState<boolean>(false);

  const onSubmit = useCallback(
    (values: FormData) => onVerify(values.code),
    [onVerify]
  );
  const handleOnResendCode = useCallback(() => {
    onResendCode(email);
    startTimer(resendTimerDuration);
  }, [onResendCode, email, startTimer, resendTimerDuration]);

  useEffect(() => {
    startTimer(resendTimerDuration);
  }, [startTimer, resendTimerDuration]);

  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.header}>{translate('verifyOTP_header')}</Text>
        <Text style={styles.toEmail}>
          {translate('verifyOTP_toEmail', { email: maskEmail(email) })}
        </Text>

        {onChangeEmail && (
          <View style={styles.changeEmailContainer}>
            <Text style={styles.changeEmail}>
              {translate('verifyOTP_notYourEmail')}{' '}
            </Text>
            <Link
              style={styles.changeEmail}
              onPress={onChangeEmail}
              text={translate('verifyOTP_changeEmail')}
              showUnderline
            />
          </View>
        )}

        <Text style={styles.text}>
          {translate('verifyOTP_text')}
          {codeExpirationTime
            ? ` ${translate('verifyOTP_codeExpirationText', {
                time: codeExpirationTime,
              })}`
            : ''}
        </Text>

        <Controller
          control={control}
          name="code"
          render={({ field: { value, onChange } }) => (
            <InputOTP
              value={value}
              onChange={onChange}
              setIsCodeProvided={setIsCodeProvided}
              testID={testID}
              dismissKeyboardAfterProviding
            />
          )}
        />

        {errorMessage && (
          <Text style={styles.error}>{translate(errorMessage)}</Text>
        )}

        <View style={styles.resendCodeContainer}>
          <Text style={styles.resendCodeText}>
            {translate('verifyOTP_notReceived')}{' '}
          </Text>
          <Pressable onPress={handleOnResendCode} disabled={!hasTimerFinished}>
            <Text
              style={[
                styles.resendCodeAction,
                hasTimerFinished ? {} : styles.resendCodeActionDisabled,
              ]}
            >
              {translate('verifyOTP_resendCode')}
            </Text>
          </Pressable>
        </View>

        <View style={styles.canResendContainer}>
          <Text style={styles.canResendText}>
            {translate('verifyOTP_canResendIn')}{' '}
          </Text>
          <Text style={styles.canResendTimer}>
            <Timer />
          </Text>
        </View>
      </View>

      <Button
        style={styles.verifyButton}
        title={translate(verifyButtonText || 'verifyOTP_verify')}
        onPress={handleSubmit(onSubmit)}
        isLoading={isLoading}
        disabled={!isCodeProvided}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 130,
    paddingBottom: 20,
  },
  textContainer: {
    alignItems: 'center',
  },
  header: {
    color: verifyOTPHeaderTextColor,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    paddingBottom: 3,
  },
  toEmail: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: verifyOTPToEmailTextColor,
    paddingBottom: 3,
  },
  changeEmailContainer: {
    flexDirection: 'row',
    paddingBottom: 3,
  },
  changeEmail: {
    fontSize: 10,
    color: verifyOTPChangeEmailTextColor,
    fontFamily: 'Poppins-Regular',
  },
  text: {
    fontSize: 12,
    color: verifyOTPTextColor,
    textAlign: 'center',
    paddingTop: 5,
    paddingBottom: 20,
    fontFamily: 'Poppins-Light',
  },
  error: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: verifyOTPErrorTextColor,
    paddingTop: 10,
  },
  resendCodeContainer: {
    flexDirection: 'row',
    paddingTop: 20,
  },
  resendCodeText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: verifyOTPResendCodeTextColor,
  },
  resendCodeAction: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: verifyOTPResendCodeActionTextColor,
    textDecorationLine: 'underline',
  },
  resendCodeActionDisabled: {
    color: verifyOTPResendCodeActionDisabledTextColor,
  },
  canResendContainer: {
    flexDirection: 'row',
    paddingTop: 10,
  },
  canResendText: {
    fontSize: 12,
    fontFamily: 'Poppins-Light',
    color: verifyOTPCanResendTextColor,
  },
  canResendTimer: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: verifyOTPCanResentTimerTextColor,
  },
  verifyButton: {
    width: '100%',
  },
});

export default withKeyboardDismisser<VerifyOTPProps>(VerifyOTP);
