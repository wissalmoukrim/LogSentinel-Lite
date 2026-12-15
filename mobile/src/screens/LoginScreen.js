import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      setValidationError('Saisissez un identifiant et un mot de passe pour continuer en mode démonstration.');
      return;
    }

    setValidationError('');

    // Navigation de démonstration uniquement.
    // L'authentification réelle sera ajoutée plus tard.
    navigation.replace('Dashboard', {
      userLabel: email.trim(),
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>LS</Text>
        </View>

        <Text style={styles.title}>LogSentinel Lite</Text>

        <Text style={styles.subtitle}>
          Analyse intelligente des journaux de sécurité
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>Identifiant ou e-mail</Text>

          <TextInput
            style={styles.input}
            placeholder="Saisir votre identifiant"
            placeholderTextColor="#8A94A6"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            accessibilityLabel="Identifiant ou e-mail"
          />

          <Text style={styles.label}>Mot de passe</Text>

          <TextInput
            style={styles.input}
            placeholder="Saisir votre mot de passe"
            placeholderTextColor="#8A94A6"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            accessibilityLabel="Mot de passe de démonstration"
          />

          {validationError ? <Text accessibilityRole="alert" style={styles.errorText}>{validationError}</Text> : null}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleLogin}
          >
            <Text style={styles.buttonText}>Se connecter</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Connexion de démonstration : aucun compte ni mot de passe n’est vérifié.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FC',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 30,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#6254D8',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    color: '#172033',
  },
  subtitle: {
    fontSize: 14,
    color: '#697386',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 38,
    lineHeight: 21,
  },
  form: {
    gap: 10,
  },
  label: {
    fontSize: 14,
    color: '#30394D',
    fontWeight: '600',
    marginTop: 8,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#DDE2EE',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    fontSize: 15,
    color: '#172033',
  },
  button: {
    height: 52,
    backgroundColor: '#6254D8',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    color: '#7B8496',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 30,
  },
  errorText: {
    color: '#A33232',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
  },
});
