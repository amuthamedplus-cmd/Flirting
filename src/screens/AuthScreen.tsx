import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../constants/theme';
import { useStore } from '../store/useStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

const { width } = Dimensions.get('window');

type AuthScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Auth'>;
};

export default function AuthScreen({ navigation }: AuthScreenProps) {
  const setUser = useStore((s) => s.setUser);

  // Demo login for development - replace with real auth in production
  const handleGoogleSignIn = async () => {
    // In production, use expo-auth-session or expo-google-sign-in
    // For now, demo user for development
    setUser({
      uid: 'demo-user-123',
      email: 'demo@rizzai.app',
      displayName: 'Demo User',
      photoURL: null,
      isPro: false,
      dailyUsageCount: 0,
      lastUsageDate: new Date().toISOString().split('T')[0],
      createdAt: Date.now(),
    });
  };

  const handleAppleSignIn = async () => {
    // In production, use expo-apple-authentication
    setUser({
      uid: 'demo-user-123',
      email: 'demo@rizzai.app',
      displayName: 'Demo User',
      photoURL: null,
      isPro: false,
      dailyUsageCount: 0,
      lastUsageDate: new Date().toISOString().split('T')[0],
      createdAt: Date.now(),
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.emoji}>🔥</Text>
        <Text style={styles.title}>RizzAI</Text>
        <Text style={styles.subtitle}>Your AI-Powered Wingman</Text>
        <Text style={styles.description}>
          Screenshot any dating app conversation{'\n'}
          and get the perfect pickup line instantly
        </Text>
      </View>

      {/* Features */}
      <View style={styles.features}>
        <FeatureItem icon="camera-outline" text="Screenshot any dating app" />
        <FeatureItem icon="sparkles-outline" text="AI reads & understands context" />
        <FeatureItem icon="chatbubble-outline" text="Get 3 perfect lines every time" />
      </View>

      {/* Auth Buttons */}
      <View style={styles.authButtons}>
        <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleSignIn}>
          <Ionicons name="logo-google" size={22} color={COLORS.black} />
          <Text style={styles.googleBtnText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.appleBtn} onPress={handleAppleSignIn}>
          <Ionicons name="logo-apple" size={22} color={COLORS.white} />
          <Text style={styles.appleBtnText}>Continue with Apple</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.terms}>
        By continuing, you agree to our Terms & Privacy Policy
      </Text>
    </View>
  );
}

function FeatureItem({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={styles.featureItem}>
      <View style={styles.featureIcon}>
        <Ionicons name={icon} size={20} color={COLORS.primary} />
      </View>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  emoji: {
    fontSize: 64,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZE.hero,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
  description: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.md,
    lineHeight: 22,
  },
  features: {
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  authButtons: {
    gap: SPACING.md,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    gap: SPACING.sm,
  },
  googleBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.black,
  },
  appleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.black,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  appleBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  terms: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.lg,
  },
});
