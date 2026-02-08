import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../constants/theme';
import { TONES } from '../constants/tones';
import { useStore } from '../store/useStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Results'>;
};

export default function ResultsScreen({ navigation }: Props) {
  const {
    currentSuggestions,
    currentTone,
    currentContext,
    generations,
    toggleFavorite,
    resetFlow,
  } = useStore();

  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const currentGeneration = generations[0]; // Most recent
  const tone = TONES.find((t) => t.id === currentTone);

  const handleCopy = async (text: string, index: number) => {
    await Clipboard.setStringAsync(text);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleFavorite = () => {
    if (currentGeneration) {
      toggleFavorite(currentGeneration.id);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleContinueChat = () => {
    if (currentGeneration) {
      navigation.navigate('ContinueChat', { generationId: currentGeneration.id });
    }
  };

  const handleNewGeneration = () => {
    resetFlow();
    navigation.popToTop();
  };

  const handleTryAnotherTone = () => {
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleNewGeneration}>
          <Ionicons name="close" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerEmoji}>{tone?.emoji}</Text>
          <Text style={styles.headerTitle}>{tone?.label} Lines</Text>
        </View>
        <TouchableOpacity onPress={handleFavorite}>
          <Ionicons
            name={currentGeneration?.isFavorite ? 'heart' : 'heart-outline'}
            size={24}
            color={currentGeneration?.isFavorite ? COLORS.primary : COLORS.text}
          />
        </TouchableOpacity>
      </View>

      {/* Context */}
      {currentContext && (
        <View style={styles.contextCard}>
          <Ionicons name="eye-outline" size={16} color={COLORS.accent} />
          <Text style={styles.contextText}>{currentContext}</Text>
        </View>
      )}

      {/* Suggestions */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {currentSuggestions.map((suggestion, index) => (
          <View key={index} style={styles.suggestionCard}>
            <View style={styles.suggestionNumber}>
              <Text style={styles.suggestionNumberText}>{index + 1}</Text>
            </View>
            <Text style={styles.suggestionText}>{suggestion}</Text>
            <TouchableOpacity
              style={[
                styles.copyBtn,
                copiedIndex === index && styles.copyBtnCopied,
              ]}
              onPress={() => handleCopy(suggestion, index)}
            >
              <Ionicons
                name={copiedIndex === index ? 'checkmark' : 'copy-outline'}
                size={18}
                color={copiedIndex === index ? COLORS.success : COLORS.text}
              />
              <Text
                style={[
                  styles.copyBtnText,
                  copiedIndex === index && styles.copyBtnTextCopied,
                ]}
              >
                {copiedIndex === index ? 'Copied!' : 'Copy'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.continueBtn} onPress={handleContinueChat}>
          <Ionicons name="chatbubbles-outline" size={20} color={COLORS.white} />
          <Text style={styles.continueBtnText}>They Replied? Continue</Text>
        </TouchableOpacity>

        <View style={styles.secondaryActions}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={handleTryAnotherTone}>
            <Ionicons name="shuffle-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.secondaryBtnText}>Try Another Tone</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={handleNewGeneration}>
            <Ionicons name="add-circle-outline" size={18} color={COLORS.textSecondary} />
            <Text style={styles.secondaryBtnText}>New Screenshot</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerEmoji: {
    fontSize: 24,
  },
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  contextCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  contextText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  suggestionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    position: 'relative',
  },
  suggestionNumber: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  suggestionNumberText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    color: COLORS.white,
  },
  suggestionText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: SPACING.md,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: SPACING.xs,
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  copyBtnCopied: {
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
  },
  copyBtnText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    fontWeight: '600',
  },
  copyBtnTextCopied: {
    color: COLORS.success,
  },
  actions: {
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  continueBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  continueBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.white,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  secondaryBtnText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
