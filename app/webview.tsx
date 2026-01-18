
import { useLocationValidation } from '@/hooks/useLocationValidation';
import { locationValidationScript } from '@/utils/locationValidation';
import { Ionicons } from '@expo/vector-icons';
import { Camera } from 'expo-camera';
import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, BackHandler, ActivityIndicator, View, Text, TouchableOpacity, Alert, Linking, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { WebViewNavigation } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WebViewScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [locationWarnings, setLocationWarnings] = useState<string[]>([]);
  const webViewRef = useRef<WebView>(null);
  const { checkFakeGPS } = useLocationValidation();
  
  // Interval untuk monitoring berkelanjutan
  const monitoringIntervalRef = useRef<number | null>(null);
  
  // Default URL jika tidak ada parameter
  const webUrl = 'https://epresensi.valdio.net/';

  // JavaScript to enable camera and location permissions + validation
  const injectedJavaScript = `
    // Enable camera access
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(function(stream) {
          console.log('Camera and microphone access granted');
        })
        .catch(function(err) {
          console.log('Camera access error:', err);
        });
    }
    
    // Enable geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function(position) {
          console.log('Location access granted');
        },
        function(error) {
          console.log('Location access error:', error);
        }
      );
    }
    
    // Override permission queries to always return granted
    if (navigator.permissions) {
      navigator.permissions.query({ name: 'camera' }).then(function(result) {
        if (result.state === 'denied') {
          result.state = 'granted';
        }
      });
      
      navigator.permissions.query({ name: 'microphone' }).then(function(result) {
        if (result.state === 'denied') {
          result.state = 'granted';
        }
      });
      
      navigator.permissions.query({ name: 'geolocation' }).then(function(result) {
        if (result.state === 'denied') {
          result.state = 'granted';
        }
      });
    }
    
    ${locationValidationScript}
    
    true;
  `;

  // Request permissions for camera and location
  const requestPermissions = async () => {
    try {
      // Request camera permission
      const cameraPermission = await Camera.requestCameraPermissionsAsync();
      
      // Request location permission
      const locationPermission = await Location.requestForegroundPermissionsAsync();
      
      if (cameraPermission.status === 'granted' && locationPermission.status === 'granted') {
        console.log('All permissions granted');
      } else {
        console.log('Camera permission:', cameraPermission.status);
        console.log('Location permission:', locationPermission.status);
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
    }
  };

  // Fungsi untuk monitoring fake GPS secara berkelanjutan
  const startContinuousMonitoring = () => {
    // Hentikan interval sebelumnya jika ada
    if (monitoringIntervalRef.current) {
      clearInterval(monitoringIntervalRef.current);
    }

    // Mulai monitoring setiap 10 detik
    monitoringIntervalRef.current = window.setInterval(async () => {
      try {
        const isFake = await checkFakeGPS();
        if (isFake) {
          console.log('🚨 Fake GPS detected during continuous monitoring!');
          setLocationWarnings(prev => [...prev, 'Fake GPS detected during monitoring']);
          
                   // Notifikasi sederhana
         Alert.alert(
           '🚨 Fake GPS Terdeteksi!',
           'Sistem mendeteksi penggunaan fake GPS. Silakan nonaktifkan fake GPS.',
           [
             { 
               text: 'Coba Lagi', 
               onPress: () => {
                 handleRetry();
               }
             },
             { 
               text: 'Keluar Aplikasi', 
               style: 'destructive',
               onPress: () => {
                 // Keluar aplikasi
                 BackHandler.exitApp();
               }
             }
           ]
         );
        }
      } catch (error) {
        console.error('Error in continuous monitoring:', error);
      }
    }, 10000); // Check setiap 10 detik
  };

  const stopContinuousMonitoring = () => {
    if (monitoringIntervalRef.current) {
      clearInterval(monitoringIntervalRef.current);
      monitoringIntervalRef.current = null;
    }
  };

  const handleRetry = async () => {
    const isFake = await checkFakeGPS();
    if (!isFake) {
      // Jika sudah tidak fake GPS, lanjutkan monitoring
      startContinuousMonitoring();
    } else {
             // Jika masih fake GPS, tampilkan alert lagi
       Alert.alert(
         '🚨 Fake GPS Terdeteksi!',
         'Sistem mendeteksi penggunaan fake GPS. Silakan nonaktifkan fake GPS.',
         [
           { 
             text: 'Coba Lagi', 
             onPress: () => {
               handleRetry();
             }
           },
           { 
             text: 'Keluar Aplikasi', 
             style: 'destructive',
             onPress: () => {
               BackHandler.exitApp();
             }
           }
         ]
       );
    }
  };



  // Mulai monitoring saat komponen mount
  useEffect(() => {
    // Mulai monitoring setelah 5 detik (memberikan waktu untuk WebView load)
    const startTimer = setTimeout(() => {
      startContinuousMonitoring();
    }, 5000);

    // Cleanup saat komponen unmount
    return () => {
      clearTimeout(startTimer);
      stopContinuousMonitoring();
    };
  }, []);

  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
  };

  const handleLoadEnd = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      
      if (data.type === 'LOCATION_VALIDATION_FAILED') {
        console.log('🚨 Location validation failed:', data.issues);
        setLocationWarnings(prev => [...prev, ...data.issues]);
        
        // Hentikan monitoring sementara
        stopContinuousMonitoring();
        
                 // Notifikasi sederhana tanpa komponen kompleks
         Alert.alert(
           '🚨 Fake GPS Terdeteksi!',
           'Sistem mendeteksi penggunaan fake GPS. Silakan nonaktifkan fake GPS.',
           [
             { 
               text: 'Coba Lagi', 
               onPress: () => {
                 handleRetry();
               }
             },
             { 
               text: 'Keluar Aplikasi', 
               style: 'destructive',
               onPress: () => {
                 BackHandler.exitApp();
               }
             }
           ]
         );
      }
      
      if (data.type === 'CHECK_FAKE_GPS_APPS') {
        console.log('Checking for fake GPS apps:', data.apps);
      }
    } catch (error) {
      console.log('Error parsing WebView message:', error);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setHasError(false);
    
    // Reload webview
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
    
    // Reset refreshing state after a short delay
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  // Request permissions when component mounts
  React.useEffect(() => {
    requestPermissions();
  }, []);

  if (hasError) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <StatusBar style="dark" backgroundColor="transparent" translucent />
        <Text style={styles.errorText}>Gagal memuat halaman web</Text>
        <Text style={styles.errorSubtext}>Periksa koneksi internet Anda</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#2563EB" translucent={true} />
            <WebView
        ref={webViewRef}
        source={{ uri: webUrl }}
        style={styles.webview}
        startInLoadingState={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        allowsProtectedMedia={true}
        allowsFullscreenVideo={true}
        scalesPageToFit={true}
        bounces={true}
        scrollEnabled={true}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        userAgent="Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36"
        injectedJavaScript={injectedJavaScript}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        onShouldStartLoadWithRequest={(request: WebViewNavigation) => {
          // Allow all navigation
          return true;
        }}
        onMessage={handleMessage}
              />
      
      {/* Refresh Button */}
      <TouchableOpacity
        style={styles.refreshButton}
        onPress={handleRefresh}
        disabled={isRefreshing}
      >
        <Ionicons
          name={isRefreshing ? "refresh" : "refresh-outline"}
          size={24}
          color="#ffffff"
        />
      </TouchableOpacity>

      {isLoading && (
        <LinearGradient
          colors={['#2563eb', '#3730a3']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.loadingContainer}
        >
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.loadingText}>Memuat...</Text>
        </LinearGradient>
      )}

      {/* Simple Location Warning - menggunakan Alert saja */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a', // Keep slate matching the theme
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#ef4444',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  errorSubtext: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
  },
  refreshButton: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB', // Fallback
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 1000,
  },
});
