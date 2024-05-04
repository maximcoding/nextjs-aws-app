import React from 'react';
import { Pressable } from 'react-native';

interface SocialSignInButtonProps {
  children: React.ReactNode;
  testID?: string;
  onPress: () => void;
}

const SocialSignInButton = ({
  children,
  onPress,
  testID,
}: SocialSignInButtonProps) => (
  <Pressable
    style={({ pressed }) => ({
      opacity: pressed ? 0.8 : 1,
    })}
    testID={testID}
    onPress={onPress}
  >
    {children}
  </Pressable>
);

export default SocialSignInButton;
