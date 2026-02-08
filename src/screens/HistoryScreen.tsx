import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../constants/theme';
import { TONES } from '../constants/tones';
import { useStore } from '../store/useStore';
import { Generation } from '../types';

export default function HistoryScreen() {
  const { generations, toggleFavorite } = useStore();
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const filteredGenerations = showFavoritesOnly
    ? generations.filter((g) => g.isFavorite)
    : generations;

  const handleFavorite = (id: string) => {
    toggleFavorite(id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleCopy = async (text: string) => {
    await Clipboard.setStringAsync(text);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const renderItem = ({ item }: { item: Generation }) => {
    const tone = TONES.find((t) => t.id === item.tone);
    const timeAgo = getTimeAgo(item.createdAt);

    return (
      <View style={styles.card}>
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.toneEmoji}>{tone?.emoji}</Text>
            <View>
              <Text style={styles.toneLabel}>{tone?.label}</Text>
              <Text style={styles.timeText}>{timeAgo}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => handleFavorite(item.id)}>
            <Ionicons
              name={item.isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={item.isFavorite ? COLORS.primary : COLORS.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Context */}
        {item.context && (
          <Text style={styles.contextText} numberOfLines={2}>
            {item.context}
          </Text>
        )}

        {/* Suggestions */}
        {item.suggestions.map((suggestion, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.suggestionRow}
            onPress={() => handleCopy(suggestion)}
            activeOpacity={0.7}
          >
            <Text style={styles.suggestionIdx}>{idx + 1}.</Text>
            <Text style={styles.suggestionText} numberOfLines={2}>
              {suggestion}
            </Text>
            <Ionicons name="copy-outline" size={16} color={COLORS.textMuted} />
          </TouchableOpacity>
        ))}

        {item.isFollowUp && (
          <View style={styles.followUpBadge}>
            <Ionicons name="return-down-forward" size={12} color={COLORS.accent} />
            <Text style={styles.followUpText}>Follow-up</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>History</Text>
        <TouchableOpacity
          style={[styles.filterBtn, showFavoritesOnly && styles.filterBtnActive]}
          onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}
        >
          <Ionicons
            name={showFavoritesOnly ? 'heart' : 'heart-outline'}
            size={16}
            color={showFavoritesOnly ? COLORS.primary : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.filterBtnText,
              showFavoritesOnly && styles.filterBtnTextActive,
            ]}
          >
            Favorites
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {filteredGenerations.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons
            name={showFavoritesOnly ? 'heart-outline' : 'time-outline'}
            size={64}
            color={COLORS.surfaceLight}
          />
          <Text style={styles.emptyTitle}>
            {showFavoritesOnly ? 'No favorites yet' : 'No history yet'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {showFavoritesOnly
              ? 'Heart your favorite lines to save them here'
              : 'Generate your first pickup lines to see them here'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredGenerations}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

function getTimeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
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
    fontSize: FONT_SIZE.xxl,
    fontWeight: '800',
    color: COLORS.text,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  filterBtnActive: {
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
  },
  filterBtnText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  filterBtnTextActive: {
    color: COLORS.primary,
  },
  listContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  toneEmoji: {
    fontSize: 28,
  },
  toneLabel: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  timeText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
  },
  contextText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
  },
  suggestionIdx: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    color: COLORS.primary,
    width: 18,
  },
  suggestionText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    flex: 1,
  },
  followUpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  followUpText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.accent,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
    maxWidth: 250,
  },
});
