// eBatwa — WelcomeScreen / Landing Page
// Brutalist, hyper-minimalist plain bnw design.
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar,
  Animated, TouchableOpacity, Platform, Image, Dimensions
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Custom brutalist button component
function BrutalistButton({ title, onPress, inverted = false, style }: { title: string, onPress: () => void, inverted?: boolean, style?: any }) {
  const [isHovered, setIsHovered] = useState(false);

  const isActuallyInverted = isHovered ? !inverted : inverted;

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onPress}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={[
        styles.brutalistButton,
        isActuallyInverted ? styles.btnInverted : styles.btnNormal,
        style
      ]}
    >
      <Text style={[
        styles.btnText,
        isActuallyInverted ? styles.btnTextInverted : styles.btnTextNormal
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function WelcomeScreen({ navigation }: { navigation: any }): React.JSX.Element {
  // Animations
  const borderAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideUpAnim = useRef(new Animated.Value(40)).current;
  const terminalAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(borderAnim, { toValue: 1, duration: 400, useNativeDriver: false }),
      Animated.parallel([
        Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(slideUpAnim, { toValue: 0, friction: 6, tension: 40, useNativeDriver: true })
      ]),
      Animated.timing(terminalAnim, { toValue: 1, duration: 800, useNativeDriver: true })
    ]).start();
  }, []);

  const terminalText = `> eBatwa Core Stack Initialization...\n\n[FRAMEWORK]  React Native + Expo (SDK 52)\n[STATE]      Zustand + Immer + Persist\n[BLOCKCHAIN] ethers.js (v6)\n[NETWORK]    Polygon Mainnet & Amoy Testnet\n[DATA_APIS]  Infura | Alchemy | CoinGecko\n\n> Stack validated. Integrity verified.█`;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* ── Section 1: Global Navigation ── */}
      <View style={styles.navBar}>
        <Text style={styles.navLogo}>eBatwa</Text>
        {Platform.OS === 'web' && SCREEN_WIDTH > 768 && (
          <View style={styles.navLinks}>
            {['Features', 'Architecture Approach', 'Security Model Evaluation', 'Download'].map(link => (
              <TouchableOpacity key={link} style={styles.navLinkWrapper}>
                <Text style={styles.navLink}>{link}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <ScrollView style={styles.scrollContainer} contentContainerStyle={{ flexGrow: 1 }}>
        
        {/* ── Section 2: Hero Section ── */}
        <View style={styles.heroSection}>
          <Animated.View style={[styles.heroLeft, { opacity: opacityAnim, transform: [{ translateY: slideUpAnim }] }]}>
            <Text style={styles.heroH1}>Absolute Custody. Zero Compromise.</Text>
            <Text style={styles.heroH2}>
              The definitive Polygon wallet. Built for uncompromising security, rapid execution, and absolute sovereignty over your digital assets.
            </Text>
            <View style={styles.heroCtas}>
              <BrutalistButton inverted title="Download for iOS/Android" onPress={() => navigation.navigate('CreateWallet')} />
              <BrutalistButton title="Launch Web Interface" onPress={() => navigation.navigate('CreateWallet')} />
              <BrutalistButton title="Import Existing Wallet" onPress={() => navigation.navigate('ImportWallet')} style={{ marginTop: 16, borderColor: '#333' }} />
            </View>
          </Animated.View>
          <Animated.View style={[styles.heroRight, { opacity: opacityAnim }]}>
            <Image 
              source={require('../../assets/hero_vault_man.png')} 
              style={styles.heroImage}
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        {/* ── Section 3: Project Approaches & Core Features ── */}
        <View style={styles.featuresSection}>
          <Text style={styles.gridHeader}>System Capabilities.</Text>
          <View style={styles.gridContainer}>
            <Animated.View style={[styles.gridColumn, { borderColor: '#FFFFFF', borderLeftWidth: borderAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) }]}>
              <Text style={styles.gridNum}>[01]</Text>
              <Text style={styles.gridTitle}>Seamless Cross-Platform</Text>
              <Text style={styles.gridDesc}>Engineered on Expo SDK 52. Enforces native biometric hardware execution on iOS and Android. Executes graceful, secure local-storage fallbacks on web environments. One codebase, absolute parity.</Text>
            </Animated.View>
            <Animated.View style={[styles.gridColumn, { borderColor: '#FFFFFF', borderLeftWidth: borderAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) }]}>
              <Text style={styles.gridNum}>[02]</Text>
              <Text style={styles.gridTitle}>Real-Time Data Execution</Text>
              <Text style={styles.gridDesc}>Live integration with CoinGecko for instant fiat-to-asset calculations. Integrated live gas oracles dictating precise Slow, Standard, and Fast tier metrics directly from the Polygon network.</Text>
            </Animated.View>
            <Animated.View style={[styles.gridColumn, { borderColor: '#FFFFFF', borderLeftWidth: borderAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }), borderRightWidth: borderAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) }]}>
              <Text style={styles.gridNum}>[03]</Text>
              <Text style={styles.gridTitle}>Complete History Indexing</Text>
              <Text style={styles.gridDesc}>Alchemy-powered node indexing constructs a robust, immutable historical transaction feed. Every state change, every transfer, tracked and logged with clinical precision.</Text>
            </Animated.View>
          </View>
        </View>

        {/* ── Section 4: Security Model Evaluation ── */}
        <View style={styles.securitySection}>
          <Text style={styles.securityTitle}>FOUNDATIONAL SECURITY ARCHITECTURE</Text>
          <Text style={styles.securitySubtitle}>src/crypto/keystore.ts // The Biometric Gate</Text>
          <Image 
            source={require('../../assets/security_gate_man.png')} 
            style={styles.securityImage}
            resizeMode="contain"
          />
          <Text style={styles.securityBody}>
            BIP-39 HD wallet keys are stored exclusively within hardware-backed expo-secure-store enclaves. Keys never touch standard AsyncStorage.{'\n\n'}
            The Global State (Zustand + immer) is blinded. It possesses zero knowledge of the private key. When a payload requires authorization, the state requests a signature from the Keystore. This request triggers a mandatory, un-bypassable biometric gate (Face ID / Touch ID protocols). Keys are loaded into volatile memory for the millisecond of signing, then instantly purged.
          </Text>
        </View>

        {/* ── Section 5: Architecture Data & Developer Stack ── */}
        <View style={styles.terminalSection}>
          <View style={styles.terminalWindow}>
            <View style={styles.terminalHeader}>
              <Text style={styles.terminalTitle}>system_diagnostics.exe</Text>
            </View>
            <View style={styles.terminalBody}>
              <Animated.Text style={[styles.terminalText, { opacity: terminalAnim }]}>
                {terminalText}
              </Animated.Text>
            </View>
          </View>
        </View>

        {/* ── Section 6: Final CTA & Footer ── */}
        <View style={styles.footerSection}>
          <View style={styles.finalCta}>
            <Text style={styles.finalH1}>INITIATE SEQUENCE.</Text>
            <BrutalistButton inverted title="Connect to Polygon Mainnet / Amoy" onPress={() => navigation.navigate('CreateWallet')} style={{ alignSelf: 'center', marginTop: 24 }} />
            <Image 
              source={require('../../assets/cta_polygon.png')} 
              style={styles.ctaEmblem}
              resizeMode="contain"
            />
          </View>
          
          <View style={styles.footerLinksGrid}>
            <Text style={styles.footerLink}>GitHub Repo</Text>
            <Text style={styles.footerLink}>Documentation</Text>
            <Text style={styles.footerLink}>Privacy Protocol</Text>
            <Text style={styles.footerLink}>Terms of Execution</Text>
          </View>

          <Text style={styles.disclaimer}>
            DISCLAIMER: This application deals with real cryptographic keys. Developers assume no liability for lost funds. Safeguard your 12-word recovery phrase.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  scrollContainer: { flex: 1 },

  // Buttons
  brutalistButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 0,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } : {}),
  },
  btnNormal: { backgroundColor: '#000000' },
  btnInverted: { backgroundColor: '#FFFFFF' },
  btnText: { fontFamily: 'Space Mono', fontSize: 16, fontWeight: '700', textTransform: 'uppercase' },
  btnTextNormal: { color: '#FFFFFF' },
  btnTextInverted: { color: '#000000' },

  // Section 1: Nav
  navBar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF',
    position: Platform.OS === 'web' ? 'fixed' : 'relative',
    top: 0, left: 0, right: 0, zIndex: 100,
  },
  navLogo: { fontFamily: 'Syne', fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' },
  navLinks: { flexDirection: 'row', gap: 32 },
  navLinkWrapper: { paddingVertical: 8 },
  navLink: { fontFamily: 'Space Mono', fontSize: 14, color: '#FFFFFF', textDecorationLine: 'none' },

  // Section 2: Hero
  heroSection: {
    flexDirection: Platform.OS === 'web' && SCREEN_WIDTH > 768 ? 'row' : 'column-reverse',
    minHeight: Platform.OS === 'web' ? '100vh' : 800,
    paddingTop: Platform.OS === 'web' ? 64 : 0,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  heroLeft: { flex: 6, paddingRight: Platform.OS === 'web' && SCREEN_WIDTH > 768 ? 48 : 0 },
  heroRight: { flex: 4, alignItems: 'center', justifyContent: 'center', width: '100%', paddingVertical: 32 },
  heroH1: { fontFamily: 'Syne', fontSize: Platform.OS === 'web' ? 72 : 48, fontWeight: 'bold', color: '#FFFFFF', lineHeight: Platform.OS === 'web' ? 80 : 54, marginBottom: 24 },
  heroH2: { fontFamily: 'Inter', fontSize: 20, color: '#FFFFFF', lineHeight: 32, marginBottom: 40, maxWidth: 600 },
  heroCtas: { flexDirection: Platform.OS === 'web' && SCREEN_WIDTH > 768 ? 'row' : 'column', gap: 16 },
  heroImage: { width: '100%', height: 400, maxWidth: 400 },

  // Section 3: Features Grid
  featuresSection: {
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#FFFFFF',
    paddingVertical: 64,
  },
  gridHeader: { fontFamily: 'Syne', fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', paddingHorizontal: 32, marginBottom: 48 },
  gridContainer: { flexDirection: Platform.OS === 'web' && SCREEN_WIDTH > 768 ? 'row' : 'column' },
  gridColumn: {
    flex: 1,
    padding: 32,
    borderTopWidth: Platform.OS === 'web' && SCREEN_WIDTH > 768 ? 0 : 1,
  },
  gridNum: { fontFamily: 'Space Mono', fontSize: 24, color: '#FFFFFF', marginBottom: 24 },
  gridTitle: { fontFamily: 'Inter', fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 16 },
  gridDesc: { fontFamily: 'Space Mono', fontSize: 14, color: '#FFFFFF', lineHeight: 24 },

  // Section 4: Security
  securitySection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 80,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  securityTitle: { fontFamily: 'Inter', fontSize: Platform.OS === 'web' ? 48 : 32, fontWeight: '900', color: '#000000', textAlign: 'center', marginBottom: 16 },
  securitySubtitle: { fontFamily: 'Space Mono', fontSize: 16, textAlign: 'center', marginBottom: 48, backgroundColor: '#000000', color: '#FFFFFF', paddingHorizontal: 16, paddingVertical: 8 },
  securityImage: { width: '100%', height: 400, maxWidth: 600, marginBottom: 48 },
  securityBody: { fontFamily: 'Space Mono', fontSize: 16, color: '#000000', lineHeight: 28, maxWidth: 800, textAlign: 'justify' },

  // Section 5: Terminal
  terminalSection: {
    backgroundColor: '#000000',
    paddingVertical: 80,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  terminalWindow: {
    width: '100%',
    maxWidth: 800,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#000000',
  },
  terminalHeader: {
    height: 40,
    borderBottomWidth: 2,
    borderBottomColor: '#FFFFFF',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  terminalTitle: { fontFamily: 'Space Mono', fontSize: 14, color: '#FFFFFF', fontWeight: 'bold' },
  terminalBody: { padding: 24, minHeight: 300 },
  terminalText: { fontFamily: 'Space Mono', fontSize: 14, color: '#FFFFFF', lineHeight: 24 },

  // Section 6: Footer
  footerSection: {
    backgroundColor: '#000000',
    borderTopWidth: 4,
    borderTopColor: '#FFFFFF',
    paddingTop: 80,
    paddingBottom: 32,
    paddingHorizontal: 32,
  },
  finalCta: { alignItems: 'center', marginBottom: 80 },
  finalH1: { fontFamily: 'Syne', fontSize: Platform.OS === 'web' ? 80 : 48, fontWeight: '900', color: '#FFFFFF', textAlign: 'center', letterSpacing: -2 },
  ctaEmblem: { width: 80, height: 80, marginTop: 48 },
  footerLinksGrid: {
    flexDirection: Platform.OS === 'web' && SCREEN_WIDTH > 768 ? 'row' : 'column',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#FFFFFF',
    paddingVertical: 24,
    marginBottom: 24,
    gap: 16,
  },
  footerLink: { fontFamily: 'Space Mono', fontSize: 14, color: '#FFFFFF', textTransform: 'uppercase' },
  disclaimer: { fontFamily: 'Space Mono', fontSize: 10, color: '#FFFFFF', textAlign: 'center', opacity: 0.7, marginTop: 16 }
});
