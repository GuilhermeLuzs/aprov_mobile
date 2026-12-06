import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Heart, Shield, UserX } from 'lucide-react-native';
import { BottomSheet, Button, MenuRow, SectionHeader, SelectableCard } from '../../components';
import { colors, space, type } from '../../theme';
import { saveCollectionVisibility, useMyCollectionVisibility, useMyInterests } from '../../queries/me';
import { COLLECTION_VISIBILITY_LABEL, type CollectionVisibility } from '../../types';
import { deactivateAccount } from '../../store/session';
import type { ProfileStackNavigation } from '../../navigation/types';

const VISIBILITY_OPTIONS: { key: CollectionVisibility; description: string }[] = [
  { key: 'public', description: 'Qualquer pessoa na APROV vê suas badges e acessórios.' },
  { key: 'followers', description: 'Só quem segue você vê a coleção completa.' },
  { key: 'private', description: 'Só você vê a coleção completa.' },
];

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export default function SettingsScreen() {
  const navigation = useNavigation<ProfileStackNavigation<'Settings'>>();
  const preferences = useMyInterests().data ?? { categories: [], companyIds: [] };
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const visibility = useMyCollectionVisibility();
  const [visibilityOpen, setVisibilityOpen] = useState(false);
  const [visibilityError, setVisibilityError] = useState<string | null>(null);

  const chooseVisibility = async (next: CollectionVisibility) => {
    setVisibilityError(null);
    const error = await saveCollectionVisibility(next);
    if (error) {
      setVisibilityError(error);
      return;
    }
    setVisibilityOpen(false);
  };

  const hasInterests = preferences.categories.length + preferences.companyIds.length > 0;
  const interestsDetail = hasInterests
    ? `${plural(preferences.categories.length, 'categoria', 'categorias')} · ${plural(preferences.companyIds.length, 'empresa', 'empresas')}`
    : 'Ainda não escolhidos';

  const deactivate = async () => {
    setConfirmDeactivate(false);
    if (await deactivateAccount()) navigation.getParent()?.getParent()?.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.group}>
          <SectionHeader title="Preferências" />
          <MenuRow
            Icon={Heart}
            label="Meus interesses"
            detail={interestsDetail}
            onPress={() => navigation.navigate('EditInterests')}
          />
        </View>

        <View style={styles.group}>
          <SectionHeader title="Privacidade" />
          <MenuRow
            Icon={Shield}
            label="Quem vê sua coleção"
            detail={COLLECTION_VISIBILITY_LABEL[visibility]}
            onPress={() => {
              setVisibilityError(null);
              setVisibilityOpen(true);
            }}
          />
        </View>

        <View style={styles.group}>
          <SectionHeader title="Conta" />
          <MenuRow
            Icon={UserX}
            label="Desativar conta"
            detail="Seu perfil e o que você publicou somem da APROV"
            destructive
            onPress={() => setConfirmDeactivate(true)}
          />
        </View>
      </ScrollView>

      <BottomSheet
        visible={visibilityOpen}
        title="Quem vê sua coleção"
        closeLabel="Fechar"
        onClose={() => setVisibilityOpen(false)}
      >
        <View style={styles.options}>
          <Text style={styles.optionsHint}>
            As badges em destaque e o que você usa aparecem para todos. Aqui você escolhe quem vê o resto.
          </Text>
          {VISIBILITY_OPTIONS.map((option) => (
            <SelectableCard
              key={option.key}
              mode="radio"
              indicatorPosition="leading"
              selected={visibility === option.key}
              onPress={() => void chooseVisibility(option.key)}
              accessibilityLabel={COLLECTION_VISIBILITY_LABEL[option.key]}
            >
              <View style={styles.optionText}>
                <Text style={styles.optionLabel}>{COLLECTION_VISIBILITY_LABEL[option.key]}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
            </SelectableCard>
          ))}
          {visibilityError ? <Text style={styles.error}>{visibilityError}</Text> : null}
        </View>
      </BottomSheet>

      <BottomSheet
        visible={confirmDeactivate}
        title="Desativar conta?"
        closeLabel="Manter conta"
        onClose={() => setConfirmDeactivate(false)}
        footer={
          <>
            <Button
              label="Cancelar"
              variant="secondary"
              onPress={() => setConfirmDeactivate(false)}
              style={styles.sheetButton}
            />
            <Button label="Desativar" onPress={() => void deactivate()} style={styles.sheetButton} />
          </>
        }
      >
        <Text style={styles.sheetText}>
          Seu perfil e seus comentários somem da APROV. Suas avaliações continuam, sem o seu nome, e
          você não consegue mais entrar com esta conta.
        </Text>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.lg, gap: space.xl },
  group: { gap: space.xs },
  sheetText: {
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    fontFamily: type.body.family,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.inkMuted,
  },
  sheetButton: { flex: 1 },
  options: { gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md },
  optionsHint: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  optionText: { gap: space.xs },
  optionLabel: {
    fontFamily: type.bodyBold.family,
    fontSize: type.bodyBold.size,
    lineHeight: type.bodyBold.lineHeight,
    color: colors.ink,
  },
  optionDescription: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.inkMuted,
  },
  error: {
    fontFamily: type.caption.family,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.disagree,
  },
});
