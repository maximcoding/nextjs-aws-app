import React from 'react';
import { StyleSheet, View } from 'react-native';

import ProfileSwitchIcon from '../../../../images/profile-switch-icon.svg';
import ProfileRing from '../../../../shared/components/profileRing/ProfileRing';
import { chooseImageComponent } from '../../../../shared/components/profileRingSelect/ProfileRingOptionForFilters';
import { useTranslation } from '../../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../../shared/context/UserProfileContext';
import TemplateIcon from './Template';

type MenuIconProps = {
  color: string;
};

const Menu = ({ color }: MenuIconProps) => {
  const { translate } = useTranslation();
  const { userProfile, selectedGroupId } = useUserProfile();

  const selectedGroup = userProfile.groups.find(
    (group) => group.id === selectedGroupId
  );

  const name = userProfile.firstName?.slice(0, 1) ?? 'M';

  const image = chooseImageComponent({
    image: selectedGroup?.avatarUrl ?? null,
    name,
    style: styles.image,
    color,
  });

  const icon = <ProfileRing size={26} image={image} style={styles.ring} />;

  return (
    <View>
      <TemplateIcon
        color={color}
        icon={icon}
        text={translate('navigationBar_menu')}
      />
      <ProfileSwitchIcon style={styles.profileSwitch} />
    </View>
  );
};

export default Menu;

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  profileSwitch: {
    position: 'absolute',
    top: 25,
    right: -5,
  },
  image: {
    width: 26,
    height: 26,
    borderRadius: 50,
    borderWidth: 1,
  },
  ring: {
    marginBottom: 7,
  },
});
