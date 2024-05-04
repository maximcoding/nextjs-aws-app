export interface AnalyticsProvider {
  initAnalytics: () => Promise<void>;
  onSignIn: (userId: string) => Promise<void>;
  screenView: (screenName: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onPurchase: (
    value: number,
    currency: string,
    priceId: string
  ) => Promise<void>;
}
