import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PermissionManager } from '../utils/permissions';

interface PresensiCameraProps {
  onPhotoTaken: (photoUri: string, location: Location.LocationObject | null) => void;
}

export default function PresensiCamera({ onPhotoTaken }: PresensiCameraProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [isCameraReady, setIsCameraReady] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  React.useEffect(() => {
    (async () => {
        // Just checking location permission manually as Camera permission is handled by hook
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
             Alert.alert('Permission Denied', 'Akses lokasi diperlukan.');
        }
    })();
  }, []);

  const takePicture = async () => {
    if (!cameraRef.current || !isCameraReady) {
      // Alert.alert('Error', 'Kamera belum siap'); 
      // CameraView might not need explicit ready state check like old Camera, but good for safety
    }

    try {
      // Get current location
      let location = null;
      try {
        location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
      } catch (locationError) {
        console.log('Error getting location:', locationError);
      }

      if (cameraRef.current) {
          const photo = await cameraRef.current.takePictureAsync({
            quality: 0.8,
            base64: false,
          });
          
          if (photo) {
            onPhotoTaken(photo.uri, location);
          }
      }

    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Error', 'Gagal mengambil foto');
    }
  };

  const flipCamera = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  if (!permission) {
    // Camera permissions are still loading.
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Tidak ada akses ke kamera</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Minta Izin Kamera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={facing}
        ref={cameraRef}
        onCameraReady={() => setIsCameraReady(true)}
      >
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.flipButton} onPress={flipCamera}>
            <Text style={styles.text}>Flip Camera</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.captureButton, !isCameraReady && styles.disabledButton]}
            onPress={takePicture}
          >
            <Text style={styles.captureButtonText}>📸</Text>
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flex: 1,
    backgroundColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    marginBottom: 40,
  },
  flipButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 15,
    borderRadius: 10,
  },
  captureButton: {
    backgroundColor: '#1e3a8a',
    padding: 20,
    borderRadius: 50,
    borderWidth: 5,
    borderColor: '#ffffff',
  },
  disabledButton: {
    backgroundColor: '#cccccc',
  },
  captureButtonText: {
    fontSize: 30,
  },
  text: {
    fontSize: 18,
    color: 'white',
  },
  button: {
    backgroundColor: '#1e3a8a',
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
});
