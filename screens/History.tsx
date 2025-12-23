import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useDojo } from '../storage/state';

const formatLabel = (action: string) => {
  if (action === 'CANDLE') return 'Vela encendida';
  if (action === 'INCENSE') return 'Incienso añadido';
  if (action === 'UNDO') return 'Deshacer';
  return action;
};

export const HistoryScreen = () => {
  const { state } = useDojo();
  const items = [...state.history].reverse();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Historial</Text>
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const date = new Date(item.timestamp).toLocaleString();
            return (
              <View style={styles.card}>
                <Text style={styles.action}>{formatLabel(item.action)}</Text>
                {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
                <Text style={styles.meta}>{`Bloque ${item.stateAfter.blockIndex} • Paso ${item.stateAfter.stepIndex}`}</Text>
                <Text style={styles.meta}>{`Incienso: ${item.stateAfter.incenseCount}`}</Text>
                <Text style={styles.time}>{date}</Text>
              </View>
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0f1624',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    color: '#f1f5f9',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  list: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 12,
  },
  action: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  note: {
    color: '#a5b4c7',
    marginTop: 4,
  },
  meta: {
    color: '#cbd5e1',
    marginTop: 2,
  },
  time: {
    color: '#8fa6c4',
    marginTop: 6,
    fontSize: 12,
  },
});

export default HistoryScreen;
