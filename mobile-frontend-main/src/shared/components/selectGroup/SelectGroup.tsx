import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  dashboardGroupsColor1,
  dashboardGroupsColor2,
  dashboardGroupsColor3,
  dashboardGroupsColor4,
  dashboardGroupsColor5,
  dashboardGroupsColor6,
} from '../../../styles/colors';
import { useUserProfile } from '../../context/UserProfileContext';
import { OptionForFilters as Option } from '../profileRingSelect';

const colors = [
  dashboardGroupsColor1,
  dashboardGroupsColor2,
  dashboardGroupsColor3,
  dashboardGroupsColor4,
  dashboardGroupsColor5,
  dashboardGroupsColor6,
];

const GroupFilter = () => {
  const { userProfile, selectedGroupId, setSelectedGroupId } = useUserProfile();

  const handleGroupPress = (id: string | null) => {
    setSelectedGroupId(id);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.list} horizontal persistentScrollbar>
        {userProfile.groups.map((group, index) => (
          <Option
            key={group.id}
            isActive={group.id === selectedGroupId}
            color={colors[index % 2]}
            name={group?.businessName ?? `# ${index + 1}`}
            id={group.id}
            onPress={handleGroupPress}
            image={group.avatarUrl ?? null}
            numberOfLines={1}
            theme="dark"
          />
        ))}
      </ScrollView>
    </View>
  );
};

export default GroupFilter;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    zIndex: 3,
  },
  list: {
    flexGrow: 4,
    paddingBottom: 5,
  },
  allGroups: {
    marginStart: 20,
    flexGrow: 1,
  },
  avatar: {
    width: 70,
    alignItems: 'center',
    paddingBottom: 5,
  },
  avatarText: {
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
  },
});
