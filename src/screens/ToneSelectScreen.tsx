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
import { TONES } from '../constants/tones';
import { useStore, useCanGenerate } from '../store/useStore';
import { generatePickupLines } from '../services/ai';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, ToneType } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ToneSelect'>;
};

export default function ToneSelectScreen({ navigation }: Props) {
  const {
    user,
    currentImageUri,
    currentTone,
    setCurrentTone,
    setSuggestions,
    setGenerating,
    isGenerating,
    addGeneration,
    incrementUsage,
  } = useStore();
  const canGenerate = useCanGenerate();

  const handleToneSelect = (toneId: ToneType, isPremium: boolean) => {
    if (isPremium && !user?.isPro) {
      navigation.navigate('Paywall');
      return;
    }
    setCurrentTone(toneId);
  };

  const handleGenerate = async () => {
    if (!currentImageUri || !currentTone) return;

    if (!canGenerate) {
      navigation.navigate('Paywall');
      return;
    }

    setGenerating(true);

    try {
      const result = await generatePickupLines({
        imageUri: currentImageUri,
        tone: currentTone,
      });

      setSuggestions(result.suggestions, result.context);
      incrementUsage();

      // Save to history
      addGeneration({
        id: Date.now().toString(),
        imageUri: currentImageUri,
        tone: currentTone,
        suggestions: result.suggestions,
        isFavorite: false,
        createdAt: Date.now(),
        context: result.context,
      });

      navigation.navigate('Results');
    } catch (error: any) {
      Alert.alert('Generation Failed', error.message || 'Something went wrong. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choose Your Vibe</Text>
        <View style={{ width: 24 }} />
      </View>

      <Text style={styles.subtitle}>
        What energy do you want to bring?
      </Text>

      {/* Tone Grid */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.toneGrid}
        showsVerticalScrollIndicator={false}
      >
        {TONES.map((tone) => (
          <TouchableOpacity
            key={tone.id}
            style={[
              styles.toneCard,
              currentTone === tone.id && styles.toneCardSelected,
              tone.isPremium && !user?.isPro && styles.toneCardLocked,
            ]}
            onPress={() => handleToneSelect(tone.id, tone.isPremium)}
            activeOpacity={0.7}
          >
            <View style={styles.toneHeader}>
              <Text style={styles.toneEmoji}>{tone.emoji}</Text>
              {tone.isPremium && !user?.isPro && (
                <View style={styles.lockBadge}>
                  <Ionicons name="lock-closed" size={10} color={COLORS.gold} />
                  <Text style={styles.lockText}>PRO</Text>
                </View>
              )}
            </View>
            <Text style={styles.toneLabel}>{tone.label}</Text>
            <Text style={styles.toneDesc}>{tone.description}</Text>
            {currentTone === tone.id && (
              <View style={styles.checkmark}>
                <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Generate Button */}
      <TouchableOpacity
        style={[
          styles.generateBtn,
          (!currentTone || isGenerating) && styles.generateBtnDisabled,
        ]}
        onPress={handleGenerate}
        disabled={!currentTone || isGenerating}
      >
        {isGenerating ? (
          <Text style={styles.generateBtnText}>Cooking up your rizz...</Text>
        ) : (
          <>
            <Ionicons name="sparkles" size={20} color={COLORS.white} />
            <Text style={styles.generateBtnText}>Generate Pickup Lines</Text>
          </>
        )}
      </TouchableOpacity>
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
    marginBottom: SPACING.sm,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  scrollView: {
    flex: 1,
  },
  toneGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  toneCard: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  toneCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.card,
  },
  toneCardLocked: {
    opacity: 0.7,
  },
  toneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  toneEmoji: {
    fontSize: 32,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    gap: 3,
  },
  lockText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.gold,
  },
  toneLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  toneDesc: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  checkmark: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
  },
  generateBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  generateBtnDisabled: {
    backgroundColor: COLORS.surfaceLight,
  },
  generateBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.white,
  },
});
