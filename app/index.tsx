import SplashScreen from '@/components/SplashScreen'; // Import Overlay
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

export default function Index() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showSplash, setShowSplash] = useState(true); // Control Splash Visibility
  const [isRefreshing, setIsRefreshing] = useState(false);
  const webViewRef = useRef<WebView>(null);
  
  // URL presensi
  const webUrl = 'https://epresensi.valdio.net/';

  // Handle Back Button
  useEffect(() => {
    const onBackPress = () => {
      if (webViewRef.current) {
        webViewRef.current.goBack();
        return true; // Prevent default behavior (exit)
      }
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => subscription.remove();
  }, []);

  // Request permissions when component mounts
  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status: cameraStatus } = await Location.requestForegroundPermissionsAsync(); 
    } catch (err) {
      console.warn(err);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setHasError(false);
    webViewRef.current?.reload();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleError = () => {
      setHasError(true);
      setIsLoading(false);
  };

  // Called when Splash Animation + Checks are done (3.5s)
  const onSplashFinish = () => {
      setShowSplash(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" backgroundColor="#2563EB" translucent={true} />
            
            {/* WebView loads in background immediately */}
            {!hasError && (
                <WebView
                    ref={webViewRef}
                    source={{ uri: webUrl }}
                    onLoadStart={() => setIsLoading(true)}
                    onLoadEnd={() => setIsLoading(false)}
                    onError={handleError}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    startInLoadingState={false} // We handle loading manually
                    geolocationEnabled={true}
                    mediaPlaybackRequiresUserAction={false}
                    allowsInlineMediaPlayback={true}
                    style={styles.webview}
                />
            )}

            {/* Refresh Button */}
             {!showSplash && !hasError && (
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
            )}

            {/* Error State */}
            {hasError && (
                <View style={styles.errorContainer}>
                    <StatusBar style="dark" backgroundColor="transparent" translucent />
                    <Text style={styles.errorText}>Gagal memuat halaman web</Text>
                    <Text style={styles.errorSubtext}>Periksa koneksi internet Anda</Text>
                    <TouchableOpacity onPress={() => { setHasError(false); webViewRef.current?.reload(); }} style={styles.retryButton}>
                        <Text style={styles.retryText}>Coba Lagi</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Optional: Small Loading Spinner if WebView is STILL loading after Splash is gone */}
            {!showSplash && isLoading && !hasError && (
                <View style={[styles.loadingContainer, { backgroundColor: '#ffffff' }]}>
                    <ActivityIndicator size="large" color="#2563EB" />
                    <Text style={styles.loadingText}>Memuat...</Text>
                </View>
            )}

            {/* SPLASH OVERLAY - Absolute Position */}
            {showSplash && (
                <View style={StyleSheet.absoluteFill}>
                    <SplashScreen onFinish={onSplashFinish} />
                </View>
            )}
            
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
    color: '#2563EB',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 20,
  },
  errorText: {
    color: '#2563EB',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorSubtext: {
    color: '#64748b',
    fontSize: 14,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  refreshButton: {
    position: 'absolute',
    bottom: 100, // Safe height above tab bar
    left: 20,   // Moved to LEFT side to avoid FAB overlap
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(37, 99, 235, 0.9)', 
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
    zIndex: 100,
  }
});
