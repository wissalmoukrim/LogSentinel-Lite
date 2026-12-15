import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../theme/colors';

const tabs = [
  { route: 'Dashboard', label: 'Accueil', mark: '⌂' },
  { route: 'ImportLogs', label: 'Importer', mark: '↑' },
  { route: 'Chronology', label: 'Chronologie', mark: '◷' },
  { route: 'History', label: 'Historique', mark: '↺' },
];

export default function BottomNavigation({ navigation, activeRoute }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(5, insets.bottom) }]} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const selected = tab.route === activeRoute;
        return (
          <Pressable
            key={tab.route}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => navigation.navigate(tab.route)}
            style={styles.tab}
          >
            <View style={[styles.iconWrap, selected && styles.iconSelected]}>
              <Text style={[styles.icon, selected && styles.iconActive]}>{tab.mark}</Text>
            </View>
            <Text style={[styles.label, selected && styles.labelActive]} numberOfLines={1}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: 64, flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: 5, paddingTop: 5, paddingBottom: 5 },
  tab: { flex: 1, minWidth: 0, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 12 },
  iconWrap: { width: 40, height: 25, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  iconSelected: { backgroundColor: colors.accent },
  icon: { color: colors.muted, fontSize: 20, lineHeight: 23, fontWeight: '700' },
  iconActive: { color: colors.accentInk },
  label: { color: colors.muted, fontSize: 10, lineHeight: 14, fontWeight: '600' },
  labelActive: { color: colors.accentInk, fontWeight: '800' },
});
