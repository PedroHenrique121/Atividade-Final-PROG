import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { auth } from './firebaseConfig';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const currencyCards = {
  USD: { name: 'Dólar Americano', countryCode: 'US' },
  USDT: { name: 'Dólar Turismo', countryCode: 'US' },
  CAD: { name: 'Dólar Canadense', countryCode: 'CA' },
  GBP: { name: 'Libra Esterlina', countryCode: 'GB' },
  ARS: { name: 'Peso Argentino', countryCode: 'AR' },
  EUR: { name: 'Euro', logo: 'data:image/jpeg;base64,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' },
  JPY: { name: 'Iene Japonês', countryCode: 'JP' },
  CHF: { name: 'Franco Suíço', countryCode: 'CH' },
  AUD: { name: 'Dólar Australiano', countryCode: 'AU' },
  CNY: { name: 'Yuan Chinês', countryCode: 'CN' },
  ILS: { name: 'Shekel Israelense', countryCode: 'IL' },
  BTC: { name: 'Bitcoin', countryCode: 'UN' },
  LTC: { name: 'Litecoin', countryCode: 'UN' },
  ETH: { name: 'Ethereum', countryCode: 'UN' },
  XRP: { name: 'XRP', countryCode: 'UN' },
  DOGE: { name: 'Dogecoin', countryCode: 'UN' },
  BTC: {
    name: 'Bitcoin',
    logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png?v=026'
  },
  ETH: {
    name: 'Ethereum',
    logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png?v=026'
  },
  LTC: {
    name: 'Litecoin',
    logo: 'https://cryptologos.cc/logos/litecoin-ltc-logo.png?v=026'
  },
  XRP: {
    name: 'XRP',
    logo: 'https://cryptologos.cc/logos/xrp-xrp-logo.png?v=026'
  },
  DOGE: {
    name: 'Dogecoin',
    logo: 'https://cryptologos.cc/logos/dogecoin-doge-logo.png?v=026'
  }
};

export default function App() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [loadingQuotes, setLoadingQuotes] = useState(false);
  const [quotes, setQuotes] = useState({
    USD: {}, USDT: {}, CAD: {}, GBP: {}, ARS: {}, BTC: {},
    LTC: {}, EUR: {}, JPY: {}, CHF: {}, AUD: {}, CNY: {},
    ILS: {}, ETH: {}, XRP: {}, DOGE: {}
  });
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (user) {
      fetchQuotes();
    }
  }, [user]);

  async function fetchQuotes() {
    setLoadingQuotes(true);
    try {
      const response = await fetch('https://economia.awesomeapi.com.br/json/all');
      const data = await response.json();

      const updatedQuotes = {};

      Object.keys(currencyCards).forEach(key => {
        updatedQuotes[key] = {
          bid: data[key]?.bid ? parseFloat(data[key].bid) : null,
          pctChange: data[key]?.pctChange ? parseFloat(data[key].pctChange) : null,
        };
      });

      setQuotes(updatedQuotes);
      setLastUpdate(new Date());
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar as cotações.');
    } finally {
      setLoadingQuotes(false);
    }
  }

  async function handleLogin() {
    if (!email && !password) {
      Alert.alert('Campos Obrigatórios', 'Por favor, preencha e-mail e senha.');
      return;
    }
    if (!email) {
      Alert.alert('E-mail Obrigatório', 'Digite seu e-mail para continuar.');
      return;
    }
    if (!password) {
      Alert.alert('Senha Obrigatória', 'Digite sua senha para continuar.');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('E-mail Inválido', 'Digite um e-mail válido (ex: usuario@email.com).');
      return;
    }
    setLoadingAuth(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      console.log('Login bem-sucedido:', result.user.email);
      setEmail('');
      setPassword('');
    } catch (error) {
      console.error('Erro ao fazer login:', error.message);
      Alert.alert('Erro de Login', error.message || 'Falha ao entrar. Verifique os dados e tente novamente.');
    } finally {
      setLoadingAuth(false);
    }
  }

  async function handleRegister() {
    if (!email && !password) {
      Alert.alert('Campos Obrigatórios', 'Por favor, preencha e-mail e senha.');
      return;
    }
    if (!email) {
      Alert.alert('E-mail Obrigatório', 'Digite seu e-mail para se cadastrar.');
      return;
    }
    if (!password) {
      Alert.alert('Senha Obrigatória', 'Digite uma senha para se cadastrar.');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('E-mail Inválido', 'Digite um e-mail válido (ex: usuario@email.com).');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Senha Fraca', 'A senha deve ter no mínimo 6 caracteres.');
      return;
    }
    setLoadingAuth(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      console.log('Cadastro bem-sucedido:', result.user.email);
      setEmail('');
      setPassword('');
      Alert.alert('Sucesso', 'Cadastro realizado! Você pode fazer login agora.');
      setMode('login');
    } catch (error) {
      console.error('Erro ao cadastrar:', error.message);
      Alert.alert('Erro de Cadastro', error.message || 'Falha no cadastro. Tente novamente.');
    } finally {
      setLoadingAuth(false);
    }
  }

  async function handleLogout() {
    await signOut(auth);
    setQuotes({ USD: { bid: null, pctChange: null }, EUR: { bid: null, pctChange: null }, MXN: { bid: null, pctChange: null } });
    setLastUpdate(null);
  }

  function formatDate(date) {
    if (!date) return 'Ainda não atualizado';
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `Última atualização: ${hours}:${minutes}`;
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.authCard}>
          <Text style={styles.authTitle}>{mode === 'login' ? 'Entrar' : 'Cadastrar'}</Text>
          <TextInput
            placeholder="E-mail"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
          />
          <TextInput
            placeholder="Senha"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={mode === 'login' ? handleLogin : handleRegister}
            disabled={loadingAuth}
          >
            {loadingAuth ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>{mode === 'login' ? 'Entrar' : 'Cadastrar'}</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => setMode(mode === 'login' ? 'register' : 'login')}
          >
            <Text style={styles.linkButtonText}>
              {mode === 'login' ? 'Ainda não tem conta? Cadastre-se' : 'Já tem conta? Faça login'}
            </Text>
          </TouchableOpacity>
        </View>
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>
            Conversor de Moedas <Text style={styles.titlePro}>Pro</Text>
          </Text>
          <View style={styles.updateSection}>
            <Text style={styles.updateLabel}>Cotação Atual</Text>
            <Text style={styles.updateTime}>{formatDate(lastUpdate)}</Text>
          </View>
        </View>

        {loadingQuotes ? (
          <ActivityIndicator size="large" color="#4A9B7F" style={styles.loader} />
        ) : (
          Object.keys(currencyCards).map(key => {
            const currency = currencyCards[key];
            const value = quotes[key]?.bid;
            const pctChange = quotes[key]?.pctChange;
            const isPositive = pctChange && pctChange >= 0;

            return (
              <View key={key} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Image
                    source={{
                      uri: currency.logo
                        ? currency.logo
                        : `https://flagsapi.com/${currency.countryCode}/flat/64.png`
                    }}
                    style={styles.flagImage}
                  />
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardCode}>{key} / BRL</Text>
                    <Text style={styles.cardName}>{currency.name}</Text>
                  </View>
                </View>
                <View style={styles.cardContent}>
                  <Text style={styles.cardValue}>
                    {value ? `R$ ${value.toFixed(2).replace('.', ',')}` : 'Não disponível'}
                  </Text>
                  {pctChange !== null && (
                    <View style={[styles.pctBadge, isPositive ? styles.pctPositive : styles.pctNegative]}>
                      <Text style={styles.pctText}>
                        {isPositive ? '▲' : '▼'} {Math.abs(pctChange).toFixed(2)}%
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })
        )}

        <TouchableOpacity style={styles.updateButton} onPress={fetchQuotes} disabled={loadingQuotes}>
          <Text style={styles.updateButtonText}>Atualizar Cotações</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Sair</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Text style={styles.bottomTab}>👤</Text>
        <Text style={[styles.bottomTab, styles.bottomTabActive]}>📊</Text>
        <Text style={styles.bottomTab}>⚙️</Text>
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B2845',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  authCard: {
    margin: 20,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  authTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20,
    color: '#1B263B',
  },
  input: {
    backgroundColor: '#F4F7FB',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    fontSize: 16,
  },
  primaryButton: {
    backgroundColor: '#2E86AB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  linkButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  linkButtonText: {
    color: '#2E86AB',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    fontStyle: 'italic',
  },
  titlePro: {
    color: '#D4A574',
    fontWeight: '800',
  },
  updateSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  updateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  updateTime: {
    fontSize: 12,
    color: '#7B8A97',
    marginTop: 4,
  },
  loader: {
    marginVertical: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  flagImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardCode: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1B263B',
  },
  cardName: {
    fontSize: 12,
    color: '#7B8A97',
    marginTop: 2,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1B263B',
  },
  pctBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  pctPositive: {
    backgroundColor: '#D4EDDA',
  },
  pctNegative: {
    backgroundColor: '#F8D7DA',
  },
  pctText: {
    fontSize: 12,
    fontWeight: '700',
  },
  updateButton: {
    backgroundColor: '#4A9B7F',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  updateButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  logoutButton: {
    marginTop: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#D4A574',
    fontWeight: '700',
  },
  bottomBar: {
    height: 70,
    borderTopWidth: 1,
    borderTopColor: '#E5E8EC',
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  bottomTab: {
    color: '#7B8A97',
    fontWeight: '600',
    fontSize: 20,
  },
  bottomTabActive: {
    color: '#4A9B7F',
  },
});
