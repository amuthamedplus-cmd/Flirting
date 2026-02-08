import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../constants/theme';
import { useStore } from '../store/useStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Paywall'>;
};

export default function PaywallScreen({ navigation }: Props) {
  const { user, setUser } = useStore();

  const handlePurchase = async (plan: 'monthly' | 'yearly') => {
    // In production, use RevenueCat:
    // import Purchases from 'react-native-purchases';
    // const offerings = await Purchases.getOfferings();
    // const purchaserInfo = await Purchases.purchasePackage(package);

    // Demo: Simulate purchase
    Alert.alert(
      'Purchase Successful!',
      `You're now a Pro member with the ${plan} plan!`,
      [
        {
          text: 'Awesome!',
          onPress: () => {
            if (user) {
              setUser({ ...user, isPro: true });
            }
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleRestore = async () => {
    // In production:
    // const purchaserInfo = await Purchases.restorePurchases();
    Alert.alert('No Purchases Found', 'No previous purchases were found to restore.');
  };

  return (
    <View style={styles.container}>
      {/* Close Button */}
      <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="close" size={28} color={COLORS.text} />
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.crown}>👑</Text>
          <Text style={styles.title}>Upgrade to Pro</Text>
          <Text style={styles.subtitle}>
            Unlimited rizz. All tones. No limits.
          </Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          <FeatureRow icon="infinite-outline" text="Unlimited generations per day" />
          <FeatureRow icon="color-palette-outline" text="All 7 tone styles unlocked" />
          <FeatureRow icon="chatbubbles-outline" text="Unlimited conversation follow-ups" />
          <FeatureRow icon="flash-outline" text="Priority AI processing" />
          <FeatureRow icon="heart-outline" text="Save unlimited favorites" />
        </View>

        {/* Pricing Cards */}
        <View style={styles.plans}>
          {/* Yearly - Best Value */}
          <TouchableOpacity
            style={[styles.planCard, styles.planCardBest]}
            onPress={() => handlePurchase('yearly')}
          >
            <View style={styles.bestBadge}>
              <Text style={styles.bestBadgeText}>BEST VALUE</Text>
            </View>
            <View style={styles.planHeader}>
              <Text style={styles.planPrice}>$29.99</Text>
              <Text style={styles.planPeriod}>/year</Text>
            </View>
            <Text style={styles.planBreakdown}>Just $2.49/month</Text>
            <Text style={styles.planSaving}>Save 58%</Text>
          </TouchableOpacity>

          {/* Monthly */}
          <TouchableOpacity
            style={styles.planCard}
            onPress={() => handlePurchase('monthly')}
          >
            <View style={styles.planHeader}>
              <Text style={styles.planPrice}>$5.99</Text>
              <Text style={styles.planPeriod}>/month</Text>
            </View>
            <Text style={styles.planBreakdown}>Cancel anytime</Text>
          </TouchableOpacity>
        </View>

        {/* Restore */}
        <TouchableOpacity style={styles.restoreBtn} onPress={handleRestore}>
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Payment will be charged to your App Store / Play Store account.
          Subscription automatically renews unless cancelled at least 24 hours
          before the end of the current period.
        </Text>
      </ScrollView>
    </View>
  );
}

function FeatureRow({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.featureIcon}>
        <Ionicons name={icon} size={20} color={COLORS.gold} />
      </View>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  closeBtn: {
    position: 'absolute',
    top: SPACING.xxl + SPACING.sm,
    right: SPACING.lg,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xxl + SPACING.xxl,
    paddingBottom: SPACING.xxl,
  },
  hero: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  crown: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZE.hero,
    fontWeight: '800',
    color: COLORS.gold,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  features: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  plans: {
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  planCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    position: 'relative',
  },
  planCardBest: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.card,
  },
  bestBadge: {
    position: 'absolute',
    top: -12,
    backgroundColor: COLORS.gold,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  bestBadgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '800',
    color: COLORS.black,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  planPrice: {
    fontSize: FONT_SIZE.hero,
    fontWeight: '800',
    color: COLORS.text,
  },
  planPeriod: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
  },
  planBreakdown: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  planSaving: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    color: COLORS.success,
    marginTop: SPACING.xs,
  },
  restoreBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  restoreText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
  },
  disclaimer: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});
