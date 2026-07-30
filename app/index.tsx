import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, Image, TouchableOpacity,
  Alert, Platform, FlatList, Dimensions
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Accelerometer } from 'expo-sensors';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const columnWidth = width / 3 - 15;

export default function Hardware() {
  const [images, setImages] = useState<string[]>([]);

  // 1. Função para tirar foto com a câmera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert("Erro", "Precisamos de permissão para usar a câmera!");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages(prev => [result.assets[0].uri, ...prev]);
    }
  };

  // 2. Função para escolher imagem da galeria (estava faltando)
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages(prev => [result.assets[0].uri, ...prev]);
    }
  };

  // 3. Sensor de aceleração com cálculo da força
  useEffect(() => {
    if (Platform.OS === 'web') return;

    Accelerometer.setUpdateInterval(100);

    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      const totalForce = Math.sqrt(x * x + y * y + z * z);
      if (totalForce > 3.5) {
        handleShake();
      }
    });

    return () => subscription.remove();
  }, [images]);

  const handleShake = () => {
    if (images.length > 0) {
      setImages([]);
      Alert.alert("Viagem Resetada", "Você apagou todas as fotos da galeria!");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>TravelLog 🛫</Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button} onPress={takePhoto}>
          <Text style={styles.buttonText}>Tirar Foto 📸</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.btnGallery]}
          onPress={pickImage}
        >
          <Text style={styles.buttonText}>Ver Galeria 🖼️</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>Minha Galeria de Viagem</Text>

      <FlatList
        data={images}
        keyExtractor={(item, index) => index.toString()}
        numColumns={3}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Image source={{ uri: item }} style={styles.thumbnail} />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhuma foto registrada ainda.</Text>
        }
      />

      <Text style={styles.hint}>Dica: Chacoalhe para limpar a galeria!</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 10
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#2c3e50'
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  button: {
    flex: 1,
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
    elevation: 3
  },
  btnGallery: {
    backgroundColor: '#2ecc71'
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#34495e'
  },
  listContent: {
    paddingBottom: 20
  },
  thumbnail: {
    width: columnWidth,
    height: columnWidth,
    margin: 5,
    borderRadius: 8,
    backgroundColor: '#eee'
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#95a5a6',
    fontStyle: 'italic'
  },
  hint: {
    textAlign: 'center',
    marginVertical: 15,
    color: '#bdc3c7',
    fontSize: 12
  }
});