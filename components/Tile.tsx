import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface TileProps {
  char: string;
  isSelected?: boolean;
  bonus?: 'point' | 'time';
  isHole?: boolean;
}

export const Tile: React.FC<TileProps> = ({ char, isSelected, bonus, isHole }) => {
  if (isHole) {
    return (
      <View style={[styles.tile, styles.hole]}>
      </View>
    );
  }

  return (
    <View style={[styles.tile, isSelected && styles.selected]}>
      {bonus === 'point' && <Text style={styles.bonusIcon}>⭐</Text>}
      {bonus === 'time' && <Text style={styles.bonusIcon}>⏳</Text>}
      <Text style={[styles.text, isSelected && styles.textSelected]}>
        {char}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  tile: {
    width: 48,
    height: 48,
    margin: 4,
    backgroundColor: '#2A2A35',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#3a3a48',
  },
  hole: {
    backgroundColor: '#2A1F1F',
    borderColor: '#4A3434',
    borderStyle: 'dashed',
    borderWidth: 2,
    opacity: 0.9,
    elevation: 0,
    shadowOpacity: 0,
  },
  selected: {
    backgroundColor: '#00E5FF',
    borderColor: '#00B8D4',
    transform: [{ scale: 1.05 }],
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ECEFF1',
  },
  textSelected: {
    color: '#000000',
  },
  bonusIcon: {
    position: 'absolute',
    top: -6,
    right: -6,
    fontSize: 16,
    zIndex: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 3,
  },
});
