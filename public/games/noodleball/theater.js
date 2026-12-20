import * as T from "./three/three.webgpu.min.js";
import { group, materials, place, reflections } from "./studio.js";
import { kitchen } from "./kitchen.js";
import { districts } from "./districts.js";

async function mount(host, antialias = true) {
  const powerPreference = "high-performance";
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference }).catch(() => null);
  // Chrome can offer a CPU WebGPU adapter even with accelerated WebGL2.
  const forceWebGL = !adapter || adapter.info?.isFallbackAdapter === true;
  const renderer = new T.WebGPURenderer({ antialias, alpha: false, powerPreference, forceWebGL });
  await renderer.init();
  // An incomplete HDR framebuffer can silently leave only the HUD visible.
  if (renderer.backend.isWebGLBackend) {
    const gl = renderer.getContext();
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) {
      renderer.dispose();
      host.dataset.backend = "canvas";
      return;
    }
    if (antialias && !gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)?.includes(renderer.samples)) {
      renderer.dispose();
      return mount(host, false);
    }
  }
  const scene = new T.Scene();
  scene.environment = reflections();
  scene.environmentIntensity = 0.54;
  scene.fog = new T.Fog(0x29132a, 1560, 3270);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  scene.add(new T.HemisphereLight(0xffefde, 0xff988a, 0.52));
  const key = place(scene, new T.DirectionalLight(0xffe2bd, 1.83), -435, 654, 715);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -770, right: 770, top: 700, bottom: -700, near: 10, far: 2300 });
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.85;
  place(scene, new T.DirectionalLight(0x99dfff, 1.35), 160, 213, -333);
  const camera = new T.PerspectiveCamera(35, 1, 10, 4500);
  const distance = 1450;
  const stage = group(scene);
  const palette = materials();
  const updateKitchen = kitchen(stage, palette);
  const updateDistrict = districts(scene, palette);
  const canvas = renderer.domElement;
  canvas.style.cssText = "width:100%;height:100%;display:block";
  const shadow = host.attachShadow({ mode: "closed" });
  let lastWidth, lastHeight, lastDpr;
  const backend = renderer.backend;
  if (backend.isWebGPUBackend) {
    host.dataset.adapter = backend.device.adapterInfo?.description || backend.device.adapterInfo?.vendor || "";
  } else {
    const gl = renderer.getContext();
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    host.dataset.adapter = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  }
  function fallback(error) {
    console.warn("Noodleball: using the flat accessibility renderer", error);
    window.renderTheater = null;
    canvas.remove();
    host.dataset.backend = "canvas";
  }
  renderer.onDeviceLost = fallback;
  let warming = false, ready = false;
  window.renderTheater = s => {
    if (warming) return false;
    try {
      const { clientWidth: width, clientHeight: height } = host;
      if (!width || !height) return false;
      const dpr = Math.min(2, window.devicePixelRatio);
      if (width !== lastWidth || height !== lastHeight || dpr !== lastDpr) {
        renderer.setSize(Math.round(width * dpr), Math.round(height * dpr), false);
        lastWidth = width;
        lastHeight = height;
        lastDpr = dpr;
      }
      // Off-axis perspective keeps z=0 exactly aligned with input and the HUD.
      const viewHeight = height / s.scale;
      const viewWidth = width / s.scale;
      camera.aspect = width / height;
      camera.fov = 2 * Math.atan(viewHeight / (2 * distance)) * 180 / Math.PI;
      camera.position.set(s.reduced ? 0 : 24 * Math.sin(s.time * 0.32) + 0.07 * (s.buns[0]?.x - s.W / 2 || 0),
        s.reduced ? 0 : 9 * Math.cos(s.time * 0.61), distance);
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[8] = -2 * (camera.position.x + s.offsetX) / viewWidth;
      camera.projectionMatrix.elements[9] = -2 * (camera.position.y - s.offsetY) / viewHeight;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      stage.position.set(-s.W / 2, s.H / 2, 0);
      updateKitchen(s);
      updateDistrict({ ...s, viewWidth });
      if (!ready) {
        // Keep the original field playable while the GPU prepares its pipelines.
        warming = true;
        renderer.compileAsync(scene, camera).then(() => {
          ready = true;
          warming = false;
        }, fallback);
        return false;
      }
      renderer.render(scene, camera);
      if (!canvas.isConnected) shadow.append(canvas);
      host.dataset.backend = backend.isWebGPUBackend ? "webgpu" : "webgl2";
      return true;
    } catch (error) {
      fallback(error);
      return false;
    }
  };
}

mount(document.getElementById("theater")).catch(error => {
  console.warn("Noodleball: no 3D renderer available", error);
});
