import * as THREE from "three";
import type { PreviewCapture } from "@/types/preview";

const WIDTH = 240;
const HEIGHT = 320;

export const createThumbnailCapture =
  (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    movingGroups: THREE.Object3D[],
    isReady: () => boolean,
  ): PreviewCapture =>
  () => {
    if (!isReady() || renderer.getContext().isContextLost()) return undefined;
    const rotations = movingGroups.map((group) => group.rotation.clone());
    const previousTarget = renderer.getRenderTarget();
    let target: THREE.WebGLRenderTarget | undefined;
    try {
      // Foto keranjang selalu tampak depan dan utuh, terlepas dari ayunan, putaran, atau zoom pembeli.
      movingGroups.forEach((group) => group.rotation.set(0, 0, 0));
      scene.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(scene);
      if (bounds.isEmpty()) return undefined;
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const snapshotCamera = camera.clone();
      snapshotCamera.aspect = WIDTH / HEIGHT;
      const halfHeight = Math.tan(
        THREE.MathUtils.degToRad(snapshotCamera.fov / 2),
      );
      const distance =
        1.15 *
          Math.max(
            size.y / (2 * halfHeight),
            size.x / (2 * halfHeight * snapshotCamera.aspect),
          ) +
        size.z / 2;
      snapshotCamera.position.set(center.x, center.y, center.z + distance);
      snapshotCamera.lookAt(center);
      snapshotCamera.updateProjectionMatrix();
      target = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, { samples: 4 });
      target.texture.colorSpace = renderer.outputColorSpace;
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, snapshotCamera);
      const pixels = new Uint8Array(WIDTH * HEIGHT * 4);
      renderer.readRenderTargetPixels(target, 0, 0, WIDTH, HEIGHT, pixels);
      const canvas = document.createElement("canvas");
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
      const context = canvas.getContext("2d");
      if (!context) return undefined;
      const image = context.createImageData(WIDTH, HEIGHT);
      const rowBytes = WIDTH * 4;
      // WebGL membaca piksel dari bawah; canvas 2D menyimpan baris dari atas.
      for (let row = 0; row < HEIGHT; row++) {
        const source = (HEIGHT - row - 1) * rowBytes;
        image.data.set(
          pixels.subarray(source, source + rowBytes),
          row * rowBytes,
        );
      }
      context.putImageData(image, 0, 0);
      return canvas.toDataURL("image/webp", 0.8);
    } catch {
      return undefined;
    } finally {
      movingGroups.forEach((group, index) =>
        group.rotation.copy(rotations[index]),
      );
      scene.updateMatrixWorld(true);
      renderer.setRenderTarget(previousTarget);
      target?.dispose();
    }
  };
