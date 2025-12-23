import { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  Pressable,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useDojo } from '../storage/state';

export const SettingsScreen = () => {
  const { state, updateSettings } = useDojo();
  const [busy, setBusy] = useState(false);

  const toggleConfirm = async () => {
    await updateSettings({ confirmCandle: !state.settings.confirmCandle });
  };

  const toggleHaptics = async () => {
    await updateSettings({ haptics: !state.settings.haptics });
  };

  const exportData = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const payload = JSON.stringify({
        savedAt: new Date().toISOString(),
        state,
      }, null, 2);
      const fileUri = `${FileSystem.documentDirectory}dojo-backup-${Date.now()}.json`;
      await FileSystem.writeAsStringAsync(fileUri, payload);
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, { mimeType: 'application/json' });
      } else {
        Alert.alert('Archivo guardado', fileUri);
      }
    } catch (error) {
      Alert.alert('No se pudo exportar', String(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Ajustes</Text>
        <View style={styles.row}>
          <View>
            <Text style={styles.label}>Confirmar al encender vela</Text>
            <Text style={styles.caption}>Muestra un modal antes de avanzar.</Text>
          </View>
          <Switch value={state.settings.confirmCandle} onValueChange={toggleConfirm} />
        </View>
        <View style={styles.row}>
          <View>
            <Text style={styles.label}>Vibración / haptics</Text>
            <Text style={styles.caption}>Pequeño feedback al interactuar.</Text>
          </View>
          <Switch value={state.settings.haptics} onValueChange={toggleHaptics} />
        </View>
        <Pressable style={styles.exportButton} onPress={exportData}>
          <Text style={styles.exportLabel}>{busy ? 'Preparando...' : 'Exportar copia (JSON)'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#0f1624',
  },
  container: {
    padding: 16,
  },
  title: {
    color: '#f1f5f9',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  row: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  label: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  caption: {
    color: '#a5b4c7',
    marginTop: 4,
  },
  exportButton: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    marginTop: 20,
  },
  exportLabel: {
    color: '#e2e8f0',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default SettingsScreen;
