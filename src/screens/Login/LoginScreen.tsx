import { useCallback, useEffect, useState } from 'react';
import {
  BackHandler,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BrandBackdrop,
  BrandLockup,
  Button,
  MauricioBubble,
  MauricioMascot,
  TextField,
} from '../../components';
import { ApiError, apiForgotPassword } from '../../api';
import { colors, radius, size, space, type } from '../../theme';
import { signIn, type SignInResult } from '../../store/session';
import type { RootStackParamList } from '../../navigation/types';
import { useKeyboardVisible } from '../../utils/useKeyboardVisible';
import { isValidEmail } from '../../utils/validation';

type SheetMode = 'login' | 'recover' | 'sent';

const GREETING: Record<SheetMode, string> = {
  login: 'Que bom te ver de novo!',
  recover: 'Acontece! Vamos criar uma senha nova.',
  sent: 'O link já está a caminho do seu e-mail.',
};

const SHEET_TITLE: Record<SheetMode, string> = {
  login: 'Entrar',
  recover: 'Recuperar senha',
  sent: 'Confira o seu e-mail',
};

const SIGN_IN_ERROR: Record<Exclude<SignInResult, 'ok'>, string> = {
  invalid: 'E-mail ou senha incorretos.',
  deactivated: 'Esta conta foi desativada.',
  'network-error': 'Não deu para conectar com a APROV. Confira a internet e tente de novo.',
};

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'Login'>>();
  const [formOpen, setFormOpen] = useState(false);
  const [mode, setMode] = useState<SheetMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = email.trim() !== '' && password !== '' && !submitting;

  const goBack = useCallback(() => {
    setError(null);
    if (mode === 'login') {
      setFormOpen(false);
      return;
    }
    setMode('login');
  }, [mode]);

  useEffect(() => {
    if (!formOpen) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true;
    });
    return () => subscription.remove();
  }, [formOpen, goBack]);

  const openRecovery = () => {
    setError(null);
    setMode('recover');
  };

  const requestLink = async () => {
    if (!isValidEmail(email)) {
      setError('Informe um e-mail válido.');
      return;
    }
    setSubmitting(true);
    try {
      await apiForgotPassword(email.trim());
      setError(null);
      setMode('sent');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Algo deu errado. Tente de novo.');
    } finally {
      setSubmitting(false);
    }
  };

  const submit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);
    if (result !== 'ok') {
      setError(SIGN_IN_ERROR[result]);
      return;
    }
    setError(null);
    setPassword('');
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  const openSignUp = () => navigation.navigate('SignUp');

  return (
    <BrandBackdrop style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior="padding">
        <View style={{ paddingTop: insets.top + space.lg }}>
          <BrandLockup />
        </View>

        {formOpen && keyboardVisible ? null : formOpen ? (
          <View style={styles.greeting}>
            <MauricioBubble
              text={GREETING[mode]}
              mascotSize={size.welcome.mascot.medium}
              skin="mauricio"
              outlined
            />
          </View>
        ) : (
          <View style={styles.stage}>
            <MauricioMascot size={size.welcome.mascot.large} mood="starry" skin="mauricio" outlined />
            <Text style={styles.tagline}>Avalie o que você usa, ganhe moedas e suba de nível.</Text>
          </View>
        )}

        {formOpen ? (
          <View style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
            <ScrollView
              contentContainerStyle={styles.sheetContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>{SHEET_TITLE[mode]}</Text>
                <Button label="Voltar" variant="text" size="sm" onPress={goBack} />
              </View>
              {mode === 'recover' ? (
                <>
                  <Text style={styles.hint}>Informe o e-mail da sua conta. Enviamos um link para você criar uma senha nova.</Text>
                  <View style={styles.form}>
                    <TextField
                      label="E-mail"
                      value={email}
                      onChangeText={(text) => {
                        setEmail(text);
                        setError(null);
                      }}
                      placeholder="voce@email.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      returnKeyType="send"
                      onSubmitEditing={requestLink}
                    />
                    {error ? <Text style={styles.error}>{error}</Text> : null}
                  </View>
                  <Button
                    label={submitting ? 'Enviando...' : 'Enviar link'}
                    fullWidth
                    disabled={email.trim() === '' || submitting}
                    onPress={requestLink}
                  />
                </>
              ) : null}
              {mode === 'sent' ? (
                <>
                  <Text style={styles.hint}>
                    Se houver uma conta da APROV com {email.trim()}, enviamos um link para criar uma senha nova. Ele vale
                    por 60 minutos. Não chegou? Veja a caixa de spam ou peça de novo daqui a um minuto.
                  </Text>
                  <Button label="Voltar para o login" fullWidth onPress={goBack} />
                </>
              ) : null}
              {mode === 'login' ? (
                <>
                  <View style={styles.form}>
                    <TextField
                      label="E-mail"
                      value={email}
                      onChangeText={(text) => {
                        setEmail(text);
                        setError(null);
                      }}
                      placeholder="voce@email.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      returnKeyType="next"
                    />
                    <TextField
                      label="Senha"
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        setError(null);
                      }}
                      secure
                      autoCapitalize="none"
                      autoComplete="password"
                      returnKeyType="go"
                      onSubmitEditing={submit}
                    />
                    {error ? <Text style={styles.error}>{error}</Text> : null}
                    <View style={styles.forgot}>
                      <Button label="Esqueci minha senha" variant="text" size="sm" onPress={openRecovery} />
                    </View>
                  </View>
                  <Button
                    label={submitting ? 'Entrando...' : 'Entrar'}
                    fullWidth
                    disabled={!canSubmit}
                    onPress={submit}
                  />
                  <View style={styles.signUp}>
                    <Text style={styles.signUpText}>Ainda não tem conta?</Text>
                    <Button label="Criar conta" variant="text" onPress={openSignUp} />
                  </View>
                </>
              ) : null}
            </ScrollView>
          </View>
        ) : (
          <View style={[styles.actions, { paddingBottom: insets.bottom + space.xl }]}>
            <Button label="Entrar" tone="onBrand" fullWidth onPress={() => setFormOpen(true)} />
            <Button label="Criar conta" tone="onBrand" variant="secondary" fullWidth onPress={openSignUp} />
          </View>
        )}
      </KeyboardAvoidingView>
    </BrandBackdrop>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xl,
    paddingHorizontal: space.xl,
  },
  greeting: { flex: 1, justifyContent: 'center', paddingHorizontal: space.lg },
  tagline: {
    fontFamily: type.title.family,
    fontSize: type.title.size,
    lineHeight: type.title.lineHeight,
    color: colors.surface,
    textAlign: 'center',
  },
  actions: { paddingHorizontal: space.lg, gap: space.md },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  sheetContent: { paddingHorizontal: space.lg, paddingTop: space.xl, gap: space.xl },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: {
    fontFamily: type.title.family,
    fontSize: type.title.size,
    lineHeight: type.title.lineHeight,
    color: colors.ink,
  },
  form: { gap: space.lg },
  error: {
    fontFamily: type.bodyBold.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.disagree,
  },
  forgot: { alignItems: 'flex-end' },
  hint: {
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.inkMuted,
  },
  signUp: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs },
  signUpText: {
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.inkMuted,
  },
});
