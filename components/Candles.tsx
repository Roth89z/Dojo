import { StyleSheet, View } from 'react-native';

type Props = {
  stepIndex: number;
};

export const Candles = ({ stepIndex }: Props) => {
  const litCount = Math.min(Math.max(stepIndex - 1, 0), 3);
  return (
    <View style={styles.container}>
      {[0, 1, 2].map((idx) => {
        const lit = idx < litCount;
        return <Candle key={idx} lit={lit} />;
      })}
    </View>
  );
};

const Candle = ({ lit }: { lit: boolean }) => {
  return (
    <View style={styles.candleWrapper}>
      {lit && <View style={styles.flameOuter} />}
      {lit && <View style={styles.flameInner} />}
      <View style={[styles.candleBody, lit && styles.candleBodyLit]}>
        <View style={styles.wick} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  candleWrapper: {
    alignItems: 'center',
    marginHorizontal: 8,
  },
  candleBody: {
    width: 48,
    height: 96,
    backgroundColor: '#9aa3b1',
    borderRadius: 8,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 6,
    borderWidth: 2,
    borderColor: '#7c8594',
  },
  candleBodyLit: {
    backgroundColor: '#cdd4e0',
    borderColor: '#a3adbd',
    shadowColor: '#f8d05c',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  wick: {
    width: 4,
    height: 10,
    backgroundColor: '#3d2a1a',
    borderRadius: 2,
  },
  flameOuter: {
    width: 22,
    height: 32,
    backgroundColor: '#f5c542',
    borderRadius: 12,
    transform: [{ rotate: '-2deg' }],
    opacity: 0.9,
    marginBottom: -6,
    shadowColor: '#f9e27d',
    shadowOpacity: 0.8,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  flameInner: {
    position: 'absolute',
    top: 4,
    width: 12,
    height: 18,
    backgroundColor: '#f7941e',
    borderRadius: 8,
    opacity: 0.95,
  },
});

export default Candles;
