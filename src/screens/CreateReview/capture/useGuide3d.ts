import { useCallback, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

const STORAGE_KEY = 'aprov.camera3d';

// Guardado em memória depois da primeira leitura, para a câmera não abrir
// com o 3D piscando de desligado para ligado.
let cached: boolean | undefined;

/**
 * Preferência do 3D na câmera guiada, lembrada neste aparelho.
 * Começa desligado: em celulares mais fracos a cena 3D pode travar a câmera.
 */
export function useGuide3d(): [enabled: boolean, toggle: () => void] {
  const [enabled, setEnabled] = useState(cached ?? false);

  useEffect(() => {
    if (cached !== undefined) return;
    let alive = true;
    SecureStore.getItemAsync(STORAGE_KEY)
      .then((stored) => {
        cached = stored === '1';
        if (alive) setEnabled(cached);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const toggle = useCallback(() => {
    const next = !enabled;
    cached = next;
    setEnabled(next);
    SecureStore.setItemAsync(STORAGE_KEY, next ? '1' : '0').catch(() => {});
  }, [enabled]);

  return [enabled, toggle];
}
