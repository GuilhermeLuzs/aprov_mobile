/**
 * O three (r187) cria um FinalizationRegistry, e às vezes um WeakRef, no
 * renderizador WebGL. O Hermes, motor de JS do React Native, não tem o
 * FinalizationRegistry, e a cena 3D quebra com
 * "Property 'FinalizationRegistry' doesn't exist".
 *
 * O three só usa esses recursos para liberar memória de texturas e geometrias
 * que o coletor de lixo já recolheu. Sem eles, a limpeza acontece no dispose()
 * do renderizador, quando a cena 3D é desmontada. Com os dois modelos da
 * câmera guiada, isso não faz diferença.
 */
const scope = globalThis as unknown as Record<string, unknown>;

if (typeof scope.FinalizationRegistry === 'undefined') {
  scope.FinalizationRegistry = class {
    register() {}
    unregister() {
      return false;
    }
  };
}

if (typeof scope.WeakRef === 'undefined') {
  scope.WeakRef = class<T extends object> {
    constructor(private readonly target: T) {}
    deref() {
      return this.target;
    }
  };
}

export {};
