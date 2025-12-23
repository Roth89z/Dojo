import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  StyleProp,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import Candles from '../components/Candles';
import IncenseRing from '../components/IncenseRing';
import { useDojo } from '../storage/state';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';

export type HomeProps = NativeStackScreenProps<RootStackParamList, 'Home'>;

const Button = ({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) => (
  <Pressable
    style={({ pressed }) => [styles.button, style, pressed && styles.buttonPressed]}
    onPress={onPress}
  >
    <Text style={styles.buttonLabel}>{label}</Text>
  </Pressable>
);

export const HomeScreen = ({ navigation }: HomeProps) => {
  const { state, lightCandle, addIncense, undoLast } = useDojo();
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [completedVisible, setCompletedVisible] = useState(false);

  useEffect(() => {
    if (state.completed) {
      setCompletedVisible(true);
    }
  }, [state.completed]);

  const nextLabel = useMemo(() => {
    if (state.stepIndex > 3 || state.completed) return 'Completado';
    return `${state.blockIndex}-${state.stepIndex}`;
  }, [state.blockIndex, state.completed, state.stepIndex]);

  const handleLight = async () => {
    if (state.settings.confirmCandle) {
      setConfirmVisible(true);
      return;
    }
    await lightCandle();
  };

  const confirmLight = async () => {
    setConfirmVisible(false);
    await lightCandle();
  };

  const handleIncense = async () => {
    await addIncense();
  };

  const handleUndo = async () => {
    await undoLast();
  };

  return (
    <DojoBackground>
      <SafeAreaView style={styles.safe}>
        <IncenseRing count={state.incenseCount} />
        <View style={styles.overlay}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{`Bloque ${state.blockIndex}`}</Text>
              <Text style={styles.subtitle}>{`Vela: ${nextLabel}`}</Text>
            </View>
            <View style={styles.links}>
              <Pressable style={styles.linkButton} onPress={() => navigation.navigate('History')}>
                <Text style={styles.link}>Historial</Text>
              </Pressable>
              <Pressable style={styles.linkButton} onPress={() => navigation.navigate('Settings')}>
                <Text style={styles.link}>Ajustes</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.content}>
            <Candles stepIndex={state.stepIndex} />
            <View style={styles.actions}>
              <Button label="Encender vela" onPress={handleLight} />
              <Button label="Añadir incienso" onPress={handleIncense} style={styles.actionSpacer} />
              <Button label="Deshacer última acción" onPress={handleUndo} style={styles.actionSpacer} />
            </View>
          </View>
        </View>
      </SafeAreaView>
      <Modal transparent visible={confirmVisible} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>¿Encender la siguiente vela?</Text>
            <Text style={styles.modalText}>Confirma para avanzar.</Text>
            <View style={styles.modalActions}>
              <Button label="Cancelar" onPress={() => setConfirmVisible(false)} />
              <Button label="Encender" onPress={confirmLight} style={styles.actionSpacer} />
            </View>
          </View>
        </View>
      </Modal>
      <Modal transparent visible={completedVisible} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Dojo completado</Text>
            <Text style={styles.modalText}>¡Has encendido todas las velas!</Text>
            <Button label="Cerrar" onPress={() => setCompletedVisible(false)} />
          </View>
        </View>
      </Modal>
    </DojoBackground>
  );
};

const DojoBackground = ({ children }: { children: React.ReactNode }) => {
  const { width, height } = useWindowDimensions();
  const cell = 32;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const tiles: React.ReactNode[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const key = `${row}-${col}`;
      const isAlt = (row + col) % 2 === 0;
      tiles.push(
        <View
          key={key}
          style={[
            styles.bgTile,
            {
              top: row * cell,
              left: col * cell,
              backgroundColor: isAlt ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)',
            },
          ]}
        />
      );
    }
  }

  return (
    <View style={styles.background}>
      <View style={styles.bgGlow} />
      <View pointerEvents="none" style={styles.bgGrid}>
        {tiles}
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#0d1420',
  },
  safe: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bgGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0f1624',
  },
  bgGrid: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
  },
  bgTile: {
    position: 'absolute',
    width: 32,
    height: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  links: {
    alignItems: 'flex-end',
  },
  linkButton: {
    paddingVertical: 4,
  },
  link: {
    color: '#c7e1ff',
    fontWeight: '600',
  },
  title: {
    color: '#f1f1f1',
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    color: '#cfd8e3',
    marginTop: 4,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    width: '100%',
    marginTop: 12,
  },
  actionSpacer: {
    marginTop: 10,
  },
  button: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  buttonPressed: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  buttonLabel: {
    color: '#f5f5f5',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#0f1624',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  modalTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
  },
  modalText: {
    color: '#d0dae6',
    marginVertical: 12,
  },
  modalActions: {
    marginTop: 8,
  },
});

export default HomeScreen;
