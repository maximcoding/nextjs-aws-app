import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import ArrowRightIcon from '../../../images/arrow-right-icon.svg';
import Post, { Mode } from '../../../shared/components/post/Post';
import PostsLoader from '../../../shared/components/post/PostsLoader';
import SectionHeader from '../../../shared/components/sectionHeader/SectionHeader';
import { useTranslation } from '../../../shared/context/TranslationContext';
import {
  editCampaignSeeMoreArrow,
  sectionHeaderSeeMoreTextColor,
} from '../../../styles/colors';
import { EditCampaignStackNavigation } from '../../../types/navigation';
import useCampaignContent from './useCampaignContent';

const adDimensions = { width: 120, height: 177 };

const CampaignContent = () => {
  const { translate } = useTranslation();

  const { width } = useWindowDimensions();
  const { navigate } = useNavigation<EditCampaignStackNavigation>();

  const { campaignContent, isFetching } = useCampaignContent();

  const doToEditCampaignContent = useCallback(() => {
    navigate('EditCampaignContent');
  }, [navigate]);

  return (
    <View style={styles.container}>
      <SectionHeader
        title={translate('editCampaign_content')}
        right={
          <View>
            <Pressable disabled={isFetching} onPress={doToEditCampaignContent}>
              <Text style={styles.editText}>
                {`${translate('editCampaign_editContent')}    `}
                <ArrowRightIcon color={editCampaignSeeMoreArrow} />
              </Text>
            </Pressable>
          </View>
        }
      />
      {isFetching ? (
        <View style={styles.adsContainerLoading}>
          <PostsLoader
            height={adDimensions.height}
            // set width so at least one ad is "hidden"
            width={width + adDimensions.width}
            verticalPadding={0}
            horizontalPadding={10}
            boxDimensions={adDimensions}
          />
        </View>
      ) : (
        <View style={styles.adsContainer}>
          <ScrollView horizontal>
            {campaignContent.map((ad) => (
              <Post
                key={ad.remoteId}
                content={ad}
                mode={Mode.Display}
                isSelected={true}
                boxDimensions={adDimensions}
              />
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 250,
  },
  adsContainer: {
    flexDirection: 'row',
    overflowX: 'scroll',
    paddingTop: 20,
    marginLeft: -5,
  },
  adsContainerLoading: {
    flexDirection: 'row',
    overflowX: 'hidden',
    paddingTop: 20,
    marginLeft: -20,
  },
  editText: {
    fontSize: 10,
    color: sectionHeaderSeeMoreTextColor,
  },
});

export default CampaignContent;
