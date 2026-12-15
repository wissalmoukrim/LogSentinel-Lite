import React from 'react';
import { StyleSheet, View } from 'react-native';
import BottomNavigation from './BottomNavigation';
import colors from '../theme/colors';

export default function ScreenFrame({ navigation, activeRoute, children }) {
  return (
    <View style={styles.frame}>
      <View style={styles.content}>{children}</View>
      <BottomNavigation navigation={navigation} activeRoute={activeRoute} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
});
