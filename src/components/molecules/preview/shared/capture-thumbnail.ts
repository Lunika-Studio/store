import * as THREE from "three";
import type { PreviewCapture } from "@/types/preview";

// 2x dari ukuran tampil di keranjang/email supaya tajam di layar retina; latar krem solid agar tidak hitam di mode gelap atau klien tanpa alpha.
const DEFAULT_SIZE = { width: 480, height: 640 };
const BACKGROUND = "#f6ecde";

export const createThumbnailCapture =
  (
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    movingGroups: THREE.Object3D[],
    isReady: () => boolean,
  ): PreviewCapture =>
  ({ width: WIDTH, height: HEIGHT, transparent = false } = DEFAULT_SIZE) => {
    if (!isReady() || renderer.getContext().isContextLost()) return undefined;
    const rotations = movingGroups.map((group) => group.rotation.clone());
    const previousTarget = renderer.getRenderTarget();
    const previousClear = renderer.getClearColor(new THREE.Color());
    const previousAlpha = renderer.getClearAlpha();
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
      // Latar transparan: warna bersihkan diset ke krem (alpha 0) supaya tepi yang halus tidak berpinggiran gelap di atas latar terang.
      renderer.setClearColor(BACKGROUND, 0);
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
      if (transparent) return canvas.toDataURL("image/png");
      const flat = document.createElement("canvas");
      flat.width = WIDTH;
      flat.height = HEIGHT;
      const flatContext = flat.getContext("2d");
      if (!flatContext) return undefined;
      flatContext.fillStyle = BACKGROUND;
      flatContext.fillRect(0, 0, WIDTH, HEIGHT);
      flatContext.drawImage(canvas, 0, 0);
      // JPEG: dibaca semua klien email (WebP tidak tampil di Outlook desktop) dan jauh lebih kecil dari PNG.
      return flat.toDataURL("image/jpeg", 0.9);
    } catch {
      return undefined;
    } finally {
      movingGroups.forEach((group, index) =>
        group.rotation.copy(rotations[index]),
      );
      scene.updateMatrixWorld(true);
      renderer.setRenderTarget(previousTarget);
      renderer.setClearColor(previousClear, previousAlpha);
      target?.dispose();
    }
  };
