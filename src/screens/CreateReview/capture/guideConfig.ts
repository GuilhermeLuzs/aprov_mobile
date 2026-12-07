export type GuidePose = 'centered' | 'offCenter';

/**
 * Modelos 3D da câmera guiada, exportados do Blender em glTF 2.0 binário (.glb):
 * a joia aparece com o produto centralizado, o negativo com ele fora do centro.
 *
 * Para ligar, salve os arquivos em assets/models/ e troque o null por:
 *
 *   {
 *     centered: require('../../../../assets/models/joia.glb'),
 *     offCenter: require('../../../../assets/models/negativo.glb'),
 *   }
 *
 * Enquanto for null, a câmera mostra as setas de direção no lugar do 3D.
 * Se o arquivo tiver animação, a primeira Action do Blender toca em loop.
 */
export const GUIDE_MODELS: Record<GuidePose, number> | null = {
  centered: require('../../../../assets/models/joia.glb'),
  offCenter: require('../../../../assets/models/negativo.glb'),
};
