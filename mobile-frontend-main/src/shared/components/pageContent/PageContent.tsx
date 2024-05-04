import React, { useCallback, useEffect, useMemo } from 'react';
import {
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  appHorizontalPadding,
  screenWithScrollHorizontalPadding,
  scrollContainerHorizontalPadding,
} from '../../../styles/constants';
import {
  Wizard as WizardType,
  WIZARD_ASYNC_KEY,
} from '../../../types/asyncStorage';
import { SinglePageContent } from '../../../types/social';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import { useSocialContent } from '../../context/SocialContentContext';
import { useTranslation } from '../../context/TranslationContext';
import useAsyncStorage from '../../hooks/useAsyncStorage.hook';
import useSearch, { Search } from '../../hooks/useSearch.hook';
import Button from '../button/Button';
import FadedScrollView from '../fadedScrollView';
import Post, { Mode } from '../post/Post';
import PostsLoader from '../post/PostsLoader';
import getSelectBoxWidth from '../selectBox/getSelectBoxWidth';
import Subheader from '../subheader/Subheader';
import withKeyboardDismisser from '../withKeyboardDismisser/withKeyboardDismisser';
import Wizard, { Body } from '../wizard';
import usePageContent from './usePageContent.hook';

interface PageContentProps {
  pageContent: Array<SinglePageContent>;
  selectedContent: Array<string>;
  onContentChange: (content: Array<SinglePageContent>) => void;
  onContentSelect: (contentId?: string) => void;
  bottomContent?: React.ReactNode;
  actionTitle: string;
  onNext: () => void;
  disableButton?: boolean;
  isLoading?: boolean;
}

const PageContent = ({
  onContentChange,
  onContentSelect,
  pageContent,
  selectedContent,
  actionTitle,
  onNext,
  disableButton = false,
  bottomContent = null,
  isLoading = false,
}: PageContentProps) => {
  const { translate } = useTranslation();
  const { width } = useWindowDimensions();

  const selectBoxDimensions = useMemo(
    () => ({
      height: 180,
      width: getSelectBoxWidth({
        paddingBetweenSelects: 10,
        selectsInRow: 3,
        minWidth: 120,
        windowWidth: width,
      }),
    }),
    [width]
  );

  const { isLoadingContent, isRefreshingContent, refreshContent } =
    usePageContent({
      onContentChange,
    });

  const { searchedData, searchPhrase, setSearchPhrase } =
    useSearch<SinglePageContent>({
      data: pageContent,
      searchBy: 'description',
    });

  const isLoaderVisible = useMemo(
    () => isLoadingContent && !selectedContent.length,
    [isLoadingContent, selectedContent]
  );

  const renderContent = useCallback(() => {
    return searchedData.map((singleContent) => (
      <Post
        content={singleContent}
        onPress={onContentSelect}
        key={singleContent.remoteId}
        isSelected={selectedContent.includes(singleContent.remoteId)}
        boxDimensions={selectBoxDimensions}
        mode={Mode.Selection}
      />
    ));
  }, [searchedData, selectedContent, selectBoxDimensions, onContentSelect]);

  const { value, setItem, isError } =
    useAsyncStorage<WizardType>(WIZARD_ASYNC_KEY);

  const { fetchMore, isFetchingMore } = useSocialContent();

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('CampaignSelectSocialContent');
    };

    prepare();
  }, []);

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('pageContent_subheaderTitle')}
        description={translate('pageContent_subheaderDescription')}
      >
        <Search
          value={searchPhrase}
          onChange={setSearchPhrase}
          placeholder={translate('searchPlaceholder')}
        />
      </Subheader>

      <View style={styles.container}>
        <FadedScrollView
          style={[
            !isLoaderVisible
              ? styles.scrollContainer
              : styles.scrollContainerWithLoading,
          ]}
          showTopFade
          refreshControl={
            !isLoaderVisible ? (
              <RefreshControl
                refreshing={isRefreshingContent}
                onRefresh={refreshContent}
              />
            ) : undefined
          }
          onScrollToEnd={() => {
            if (isFetchingMore) {
              return;
            }
            fetchMore();
          }}
        >
          {isLoaderVisible ? (
            <PostsLoader
              boxDimensions={selectBoxDimensions}
              verticalPadding={12}
              horizontalPadding={10}
            />
          ) : (
            <View style={styles.contentContainer}>{renderContent()}</View>
          )}
        </FadedScrollView>

        <View style={styles.bottomSection}>
          <Button
            style={styles.button}
            onPress={onNext}
            title={actionTitle}
            disabled={!selectedContent.length || disableButton}
            isLoading={isLoading || isFetchingMore}
          />
          {bottomContent || null}
        </View>
        {!isError && !value?.socialContent && (
          <Wizard
            header={translate('wizard_pageContent_header')}
            body={<Body text={translate('wizard_pageContent_body')} />}
            button={translate('wizard_pageContent_button')}
            onClose={() =>
              setItem((prevValue) => ({ ...prevValue, socialContent: true }))
            }
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    paddingBottom: 10,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  scrollContainer: {
    marginHorizontal: screenWithScrollHorizontalPadding,
    paddingHorizontal: scrollContainerHorizontalPadding,
  },
  scrollContainerWithLoading: {
    paddingTop: 10,
  },
  contentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
    marginVertical: -6,
    paddingTop: 10,
    paddingBottom: 10,
  },
  bottomSection: {
    paddingTop: 20,
    paddingHorizontal: appHorizontalPadding,
  },
  button: {
    marginBottom: 20,
  },
});

export default withKeyboardDismisser(withSafeAreaView(PageContent));
