import { useHeaderHeight } from '@react-navigation/elements';
import React from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

interface KeyboardAwareScrollViewWrapperProps {
  children: React.ReactNode;
}

const KeyboardAwareScrollViewWrapper = ({
  children,
}: KeyboardAwareScrollViewWrapperProps) => {
  const headerHeight = useHeaderHeight();

  return (
    <KeyboardAwareScrollView
      keyboardShouldPersistTaps="always"
      extraHeight={-headerHeight}
      enableAutomaticScroll
      enableOnAndroid
    >
      {children}
    </KeyboardAwareScrollView>
  );
};

export default KeyboardAwareScrollViewWrapper;
