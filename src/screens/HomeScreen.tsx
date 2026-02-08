import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../constants/theme';
import { FREE_DAILY_LIMIT } from '../constants/tones';
import { useStore, useRemainingGenerations } from '../store/useStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RootStackParamList, MainTabParamList } from '../types';

const { width } = Dimensions.get('window');

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type Props = {
  navigation: HomeScreenNavigationProp;
};

export default function HomeScreen({ navigation }: Props) {
  const { user, currentImageUri, setCurrentImage } = useStore();
  const remaining = useRemainingGenerations();

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Permission needed',
        'Please allow access to your photo library to upload screenshots.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets[0]) {
      setCurrentImage(result.assets[0].uri);
    }
  };

  const handleContinue = () => {
    if (!currentImageUri) {
      Alert.alert('No screenshot', 'Please upload a screenshot first.');
      return;
    }

    if (remaining <= 0 && !user?.isPro) {
      navigation.navigate('Paywall');
      return;
    }

    navigation.navigate('ToneSelect');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hey {user?.displayName?.split(' ')[0] || 'there'} 👋
          </Text>
          <Text style={styles.headerSubtitle}>Ready to level up your game?</Text>
        </View>
        {!user?.isPro && (
          <TouchableOpacity
            style={styles.proBadge}
            onPress={() => navigation.navigate('Paywall')}
          >
            <Text style={styles.proBadgeText}>PRO</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Usage Counter */}
      {!user?.isPro && (
        <View style={styles.usageBar}>
          <Ionicons name="flash" size={18} color={COLORS.gold} />
          <Text style={styles.usageText}>
            {remaining} of {FREE_DAILY_LIMIT} free generations left today
          </Text>
          <View style={styles.usageProgress}>
            <View
              style={[
                styles.usageProgressFill,
                { width: `${(remaining / FREE_DAILY_LIMIT) * 100}%` },
              ]}
            />
          </View>
        </View>
      )}

      {/* Upload Area */}
      <TouchableOpacity
        style={[styles.uploadArea, currentImageUri && styles.uploadAreaWithImage]}
        onPress={pickImage}
        activeOpacity={0.8}
      >
        {currentImageUri ? (
          <View style={styles.imagePreview}>
            <Image source={{ uri: currentImageUri }} style={styles.previewImage} />
            <View style={styles.imageOverlay}>
              <Ionicons name="swap-horizontal" size={24} color={COLORS.white} />
              <Text style={styles.changeText}>Tap to change</Text>
            </View>
          </View>
        ) : (
          <View style={styles.uploadPlaceholder}>
            <View style={styles.uploadIconContainer}>
              <Ionicons name="image-outline" size={48} color={COLORS.primary} />
            </View>
            <Text style={styles.uploadTitle}>Upload Screenshot</Text>
            <Text style={styles.uploadSubtitle}>
              Tinder, Bumble, Hinge, or any dating app
            </Text>
            <View style={styles.uploadHint}>
              <Ionicons name="information-circle-outline" size={16} color={COLORS.textMuted} />
              <Text style={styles.uploadHintText}>
                We read the screenshot to understand context
              </Text>
            </View>
          </View>
        )}
      </TouchableOpacity>

      {/* Continue Button */}
      <TouchableOpacity
        style={[
          styles.continueBtn,
          !currentImageUri && styles.continueBtnDisabled,
        ]}
        onPress={handleContinue}
        disabled={!currentImageUri}
      >
        <Text style={styles.continueBtnText}>
          {currentImageUri ? 'Choose Your Vibe' : 'Upload a Screenshot First'}
        </Text>
        {currentImageUri && (
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        )}
      </TouchableOpacity>

      {/* Quick Tips */}
      <View style={styles.tips}>
        <Text style={styles.tipsTitle}>Tips for best results</Text>
        <TipItem text="Include their bio or profile details in the screenshot" />
        <TipItem text="For follow-ups, screenshot the whole conversation" />
        <TipItem text="The clearer the screenshot, the better the lines" />
      </View>
    </View>
  );
}

function TipItem({ text }: { text: string }) {
  return (
    <View style={styles.tipItem}>
      <Text style={styles.tipBullet}>•</Text>
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xxl + SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  greeting: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  proBadge: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  proBadgeText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '800',
    color: COLORS.black,
  },
  usageBar: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
    flexWrap: 'wrap',
  },
  usageText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    flex: 1,
  },
  usageProgress: {
    width: '100%',
    height: 4,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 2,
    marginTop: SPACING.xs,
  },
  usageProgressFill: {
    height: '100%',
    backgroundColor: COLORS.gold,
    borderRadius: 2,
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  uploadAreaWithImage: {
    borderStyle: 'solid',
    borderColor: COLORS.primary,
  },
  uploadPlaceholder: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    gap: SPACING.sm,
  },
  uploadIconContainer: {
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  uploadTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  uploadSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  uploadHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.sm,
  },
  uploadHintText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  imagePreview: {
    height: 250,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.overlay,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  changeText: {
    color: COLORS.white,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  continueBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  continueBtnDisabled: {
    backgroundColor: COLORS.surfaceLight,
  },
  continueBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.white,
  },
  tips: {
    gap: SPACING.xs,
  },
  tipsTitle: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  tipItem: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  tipBullet: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.sm,
  },
  tipText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.sm,
    flex: 1,
  },
});
