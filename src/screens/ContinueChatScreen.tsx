import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../constants/theme';
import { useStore, useCanGenerate } from '../store/useStore';
import { generatePickupLines } from '../services/ai';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ContinueChat'>;
  route: RouteProp<RootStackParamList, 'ContinueChat'>;
};

export default function ContinueChatScreen({ navigation, route }: Props) {
  const { generationId } = route.params;
  const { generations, addGeneration, incrementUsage, user } = useStore();
  const canGenerate = useCanGenerate();

  const parentGeneration = generations.find((g) => g.id === generationId);

  const [replyImageUri, setReplyImageUri] = useState<string | null>(null);
  const [followUpSuggestions, setFollowUpSuggestions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets[0]) {
      setReplyImageUri(result.assets[0].uri);
      setFollowUpSuggestions([]);
    }
  };

  const handleGenerate = async () => {
    if (!replyImageUri || !parentGeneration) return;

    if (!canGenerate) {
      navigation.navigate('Paywall');
      return;
    }

    setIsGenerating(true);

    try {
      const result = await generatePickupLines({
        imageUri: replyImageUri,
        tone: parentGeneration.tone,
        isFollowUp: true,
        previousContext: parentGeneration.context,
        previousSuggestions: parentGeneration.suggestions,
      });

      setFollowUpSuggestions(result.suggestions);
      incrementUsage();

      addGeneration({
        id: Date.now().toString(),
        imageUri: replyImageUri,
        tone: parentGeneration.tone,
        suggestions: result.suggestions,
        isFavorite: false,
        createdAt: Date.now(),
        context: result.context,
        isFollowUp: true,
        parentGenerationId: generationId,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to generate follow-up lines.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (text: string, index: number) => {
    await Clipboard.setStringAsync(text);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Continue the Chat</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Previous context */}
        <View style={styles.prevContext}>
          <Text style={styles.prevLabel}>Previous conversation</Text>
          <Text style={styles.prevText}>{parentGeneration?.context}</Text>
          <Text style={styles.prevLabel}>What you sent</Text>
          <Text style={styles.prevSuggestion}>
            {parentGeneration?.suggestions[0]}
          </Text>
        </View>

        {/* Upload reply screenshot */}
        <Text style={styles.sectionTitle}>Upload their reply</Text>
        <TouchableOpacity
          style={[styles.uploadArea, replyImageUri && styles.uploadAreaWithImage]}
          onPress={pickImage}
        >
          {replyImageUri ? (
            <Image source={{ uri: replyImageUri }} style={styles.previewImage} />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Ionicons name="chatbubble-ellipses-outline" size={40} color={COLORS.primary} />
              <Text style={styles.uploadText}>Upload screenshot of their reply</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Generate Button */}
        {replyImageUri && followUpSuggestions.length === 0 && (
          <TouchableOpacity
            style={[styles.generateBtn, isGenerating && styles.generateBtnDisabled]}
            onPress={handleGenerate}
            disabled={isGenerating}
          >
            <Ionicons name="sparkles" size={20} color={COLORS.white} />
            <Text style={styles.generateBtnText}>
              {isGenerating ? 'Generating...' : 'Generate Follow-up Lines'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Follow-up Suggestions */}
        {followUpSuggestions.length > 0 && (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>Your follow-up lines</Text>
            {followUpSuggestions.map((suggestion, index) => (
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
                    size={16}
                    color={copiedIndex === index ? COLORS.success : COLORS.text}
                  />
                  <Text style={[
                    styles.copyBtnText,
                    copiedIndex === index && styles.copyBtnTextCopied,
                  ]}>
                    {copiedIndex === index ? 'Copied!' : 'Copy'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
  headerTitle: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  prevContext: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  prevLabel: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  prevText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  prevSuggestion: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    height: 200,
  },
  uploadAreaWithImage: {
    borderStyle: 'solid',
    borderColor: COLORS.primary,
  },
  uploadPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  uploadText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  generateBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  generateBtnDisabled: {
    backgroundColor: COLORS.surfaceLight,
  },
  generateBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.white,
  },
  results: {
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  suggestionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  suggestionNumber: {
    width: 24,
    height: 24,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  suggestionNumberText: {
    fontSize: FONT_SIZE.xs,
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
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  copyBtnCopied: {
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
  },
  copyBtnText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.text,
    fontWeight: '600',
  },
  copyBtnTextCopied: {
    color: COLORS.success,
  },
});
