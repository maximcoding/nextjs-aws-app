import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import AdViewsIcon from '../../../images/ad-views-icon.svg';
import CustomersIcon from '../../../images/customers-icon.svg';
import ServiceFeeIcon from '../../../images/service-fee-icon.svg';
import {
  budgetDetailsBoxDataTextColor,
  budgetDetailsBoxDescriptionTextColor,
  budgetDetailsDailyPriceTextColor,
  budgetDetailsDescriptionTextColor,
  budgetDetailsTotalPriceTextColor,
} from '../../../styles/colors';
import { useTranslation } from '../../context/TranslationContext';
import Card from '../card/Card';

interface BudgetDetailsProps {
  isLoading?: boolean;
  serviceFee: string;
  customers: string;
  adViews: string;
  totalBudget: string;
  dailyBudget: string;
}

const CampaignBudget = ({
  isLoading,
  serviceFee,
  customers,
  adViews,
  totalBudget,
  dailyBudget,
}: BudgetDetailsProps) => {
  const { translate } = useTranslation();

  return (
    <View>
      <View style={styles.detailsContainer}>
        <Card style={styles.detailsBox}>
          <ServiceFeeIcon />
          <Text style={styles.detailsBoxDescription}>
            {translate('campaignAudience_serviceFee')}
          </Text>
          {isLoading ? (
            <View style={styles.detailsBoxIndicator}>
              <ActivityIndicator size="small" />
            </View>
          ) : (
            <>
              <Text style={styles.detailsBoxData}>{serviceFee}</Text>
            </>
          )}
        </Card>
        <Card style={styles.detailsBox}>
          <CustomersIcon />
          <Text style={styles.detailsBoxDescription}>
            {translate('campaignAudience_customers')}
          </Text>
          {isLoading ? (
            <View style={styles.detailsBoxIndicator}>
              <ActivityIndicator size="small" />
            </View>
          ) : (
            <>
              <Text style={styles.detailsBoxData}>{customers}</Text>
            </>
          )}
        </Card>

        <Card style={styles.detailsBox}>
          <AdViewsIcon />
          <Text style={styles.detailsBoxDescription}>
            {translate('campaignAudience_adViews')}
          </Text>
          {isLoading ? (
            <View style={styles.detailsBoxIndicator}>
              <ActivityIndicator size="small" />
            </View>
          ) : (
            <>
              <Text style={styles.detailsBoxData}>{adViews}</Text>
            </>
          )}
        </Card>
      </View>
      <Card style={styles.budget}>
        <Text style={styles.budgetDescription}>
          {translate('campaignAudience_budget')}
        </Text>

        <View style={styles.budgetPriceContainer}>
          <Text style={styles.budgetPriceDaily}>
            ({dailyBudget} {translate('daily')})
          </Text>
          {isLoading ? (
            <View style={styles.budgetPriceTotalIndicator}>
              <ActivityIndicator size="small" />
            </View>
          ) : (
            <>
              <Text style={styles.budgetPriceTotal}>{totalBudget}</Text>
            </>
          )}
        </View>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  detailsContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  detailsBox: {
    flex: 1,
    height: 105,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  detailsBoxDescription: {
    fontSize: 10,
    paddingTop: 6,
    color: budgetDetailsBoxDescriptionTextColor,
    fontFamily: 'Poppins-Medium',
  },
  detailsBoxIndicator: {
    paddingTop: 10,
  },
  detailsBoxData: {
    fontSize: 14,
    paddingTop: 10,
    color: budgetDetailsBoxDataTextColor,
    fontFamily: 'Poppins-Medium',
  },
  budget: {
    flexDirection: 'row',
    height: 60,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginHorizontal: 5,
  },
  budgetDescription: {
    fontSize: 12,
    color: budgetDetailsDescriptionTextColor,
    fontFamily: 'Poppins-Regular',
  },
  budgetPriceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  budgetPriceDaily: {
    fontSize: 10,
    color: budgetDetailsDailyPriceTextColor,
    fontFamily: 'Poppins-Medium',
  },
  budgetPriceTotalIndicator: {
    paddingRight: 15,
    paddingLeft: 31,
  },
  budgetPriceTotal: {
    fontSize: 18,
    color: budgetDetailsTotalPriceTextColor,
    paddingLeft: 20,
    fontFamily: 'Poppins-SemiBold',
  },
});

export default CampaignBudget;
