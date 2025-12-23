import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  count: number;
  maxVisible?: number;
};

export const IncenseRing = ({ count, maxVisible = 24 }: Props) => {
  const { width, height } = useWindowDimensions();
  const visible = Math.min(count, maxVisible);
  const radius = Math.min(width, height) / 2 - 40;
  const center = { x: width / 2, y: height / 2 };
  const leftover = count - visible;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: visible }).map((_, idx) => {
        const angle = (idx / visible) * Math.PI * 2 - Math.PI / 2;
        const x = center.x + radius * Math.cos(angle) - 16;
        const y = center.y + radius * Math.sin(angle) - 16;
        return (
          <View key={idx} style={[styles.icon, { left: x, top: y }]}>
            <YinYang />
          </View>
        );
      })}
      {leftover > 0 && (
        <View style={[styles.leftoverContainer, { top: center.y - 12, left: center.x - 12 }]}> 
          <Text style={styles.leftoverText}>{`+${leftover}`}</Text>
        </View>
      )}
    </View>
  );
};

const YinYang = () => {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={50} fill="#f5f5f5" />
      <Path d="M50 0a50 50 0 1 0 0 100c-13.8 0-25-11.2-25-25s11.2-25 25-25Z" fill="#121212" />
      <Circle cx={50} cy={25} r={12.5} fill="#121212" />
      <Circle cx={50} cy={75} r={12.5} fill="#f5f5f5" />
      <Circle cx={50} cy={25} r={5.5} fill="#f5f5f5" />
      <Circle cx={50} cy={75} r={5.5} fill="#121212" />
    </Svg>
  );
};

const styles = StyleSheet.create({
  icon: {
    position: 'absolute',
    width: 32,
    height: 32,
    opacity: 0.9,
  },
  leftoverContainer: {
    position: 'absolute',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  leftoverText: {
    color: '#f5f5f5',
    fontWeight: '700',
  },
});

export default IncenseRing;
