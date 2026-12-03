import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const section = document.querySelector('.solar-band');

const COLOR_VARIANTS = {
  champagne: { label: 'Beige' },
  black: { label: 'Negro' },
  olive: { label: 'Oliva' },
};

const UP = new THREE.Vector3(0, 1, 0);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const showFallback = (host, message) => {
  host.classList.add('is-fallback', 'is-image-fallback');
  host.setAttribute('aria-label', message);
  host.replaceChildren();
  const image = document.createElement('img');
  image.src = '../assets/images/smartwatch.png';
  image.alt = 'Solar Watch con índice UV 7 y nivel alto';
  image.loading = 'lazy';
  host.appendChild(image);
};

if (section) {
  section.dataset.solarBandReady = 'true';
  const revealItems = [...section.querySelectorAll('.sb-reveal')];

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (!reduceMotion) entry.target.classList.add('is-animating');
        requestAnimationFrame(() => requestAnimationFrame(() => {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }));
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    section.querySelectorAll('.sb-visual').forEach((target) => {
      target.addEventListener('pointermove', (event) => {
        const rect = target.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
        const y = ((event.clientY - rect.top) / rect.height - 0.5) * 12;
        target.style.setProperty('--sb-px', `${x.toFixed(2)}px`);
        target.style.setProperty('--sb-py', `${y.toFixed(2)}px`);
      }, { passive: true });

      target.addEventListener('pointerleave', () => {
        target.style.setProperty('--sb-px', '0px');
        target.style.setProperty('--sb-py', '0px');
      }, { passive: true });
    });
  }

  let syncViews = () => {};
  const options = [...section.querySelectorAll('.sb-option')];
  const panels = [...section.querySelectorAll('.sb-panel')];
  const mobileQuery = window.matchMedia('(max-width: 760px)');

  const syncOptionOpenState = () => {
    options.forEach((option) => {
      option.open = !mobileQuery.matches && option.dataset.sbPanel === section.dataset.activePanel;
    });
  };

  const scrollOptionIntoView = (target) => {
    const list = target?.closest('.sb-options');
    if (!list || !mobileQuery.matches) return;
    const listRect = list.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const delta = targetRect.left + targetRect.width / 2 - (listRect.left + listRect.width / 2);
    list.scrollBy({ left: delta, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const setActivePanel = (name) => {
    section.dataset.activePanel = name;
    options.forEach((option) => {
      const active = option.dataset.sbPanel === name;
      option.classList.toggle('is-active', active);
      const body = option.querySelector('.sb-option-body');
      body?.classList.remove('is-opening');
      if (active && !mobileQuery.matches) {
        requestAnimationFrame(() => {
          body?.classList.add('is-opening');
        });
      }
    });
    syncOptionOpenState();
    panels.forEach((panel) => {
      const active = panel.dataset.sbPanel === name;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    syncViews();
  };

  options.forEach((option, index) => {
    const summary = option.querySelector('summary');
    summary?.addEventListener('click', (event) => {
      event.preventDefault();
      setActivePanel(option.dataset.sbPanel);
      scrollOptionIntoView(summary);
    });
    summary?.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const next = options[(index + direction + options.length) % options.length];
      const nextSummary = next.querySelector('summary');
      nextSummary?.focus({ preventScroll: true });
      setActivePanel(next.dataset.sbPanel);
      scrollOptionIntoView(nextSummary);
    });
  });

  mobileQuery.addEventListener?.('change', syncOptionOpenState);
  syncOptionOpenState();

  const cloneModel = (source) => {
    const clone = source.clone(true);
    clone.traverse((node) => {
      if (!node.isMesh || !node.material) return;
      node.material = Array.isArray(node.material)
        ? node.material.map((material) => material.clone())
        : node.material.clone();
    });
    return clone;
  };

  const preparedGeometry = (geometry, matrix) => {
    const prepared = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    prepared.applyMatrix4(matrix);
    Object.keys(prepared.attributes).forEach((name) => {
      if (!['position', 'normal', 'uv'].includes(name)) prepared.deleteAttribute(name);
    });
    if (!prepared.getAttribute('normal')) prepared.computeVertexNormals();
    if (!prepared.getAttribute('uv')) {
      prepared.setAttribute('uv', new THREE.BufferAttribute(
        new Float32Array(prepared.getAttribute('position').count * 2),
        2,
      ));
    }
    return prepared;
  };

  const mergeByMaterial = (root) => {
    root.updateMatrixWorld(true);
    const groups = new Map();

    root.traverse((node) => {
      if (!node.isMesh || !node.geometry) return;
      const geometry = preparedGeometry(node.geometry, node.matrixWorld);
      if (Array.isArray(node.material)) {
        node.material.forEach((material) => {
          if (!groups.has(material.uuid)) groups.set(material.uuid, { material, geometries: [] });
          groups.get(material.uuid).geometries.push(geometry.clone());
        });
        return;
      }
      if (!groups.has(node.material.uuid)) groups.set(node.material.uuid, { material: node.material, geometries: [] });
      groups.get(node.material.uuid).geometries.push(geometry);
    });

    const merged = new THREE.Group();
    groups.forEach(({ material, geometries }) => {
      const combined = mergeGeometries(geometries, false);
      if (combined) {
        merged.add(new THREE.Mesh(combined, material));
      } else {
        geometries.forEach((geometry) => merged.add(new THREE.Mesh(geometry, material)));
      }
    });
    return merged;
  };

  const buildModel = (source) => {
    const clone = cloneModel(source);
    const optimized = mergeByMaterial(clone);
    const box = new THREE.Box3().setFromObject(optimized);
    const center = box.getCenter(new THREE.Vector3());
    optimized.position.sub(center);
    const wrapper = new THREE.Group();
    wrapper.add(optimized);
    return {
      root: wrapper,
      size: box.getSize(new THREE.Vector3()),
      center,
    };
  };

  const addLights = (scene, sceneCenter, radius) => {
    const hemi = new THREE.HemisphereLight(0xfff6e6, 0x5b4636, 2.1);
    hemi.position.copy(sceneCenter);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 3.1);
    key.position.copy(sceneCenter).add(new THREE.Vector3(radius, radius * 1.5, radius * 2.4));
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xffd58a, 2.3);
    rim.position.copy(sceneCenter).add(new THREE.Vector3(-radius, radius * 0.6, -radius * 1.6));
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xbfe8ff, 1.1);
    fill.position.copy(sceneCenter).add(new THREE.Vector3(radius * 0.8, -radius, radius));
    scene.add(fill);
  };

  const createRenderer = (host) => {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);
    return renderer;
  };

  const views = [];
  let rafId = 0;
  let lastFrame = performance.now();
  const scaleTemp = new THREE.Vector3();

  const resizeView = (view) => {
    const width = Math.max(1, view.host.clientWidth);
    const height = Math.max(1, view.host.clientHeight);
    view.renderer.setSize(width, height, false);
    view.camera.aspect = width / height;
    view.camera.updateProjectionMatrix();
  };

  const requestRender = () => {
    if (rafId) return;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(tick);
  };

  const startHome = (view) => {
    if (!view.controls || view.home) return;
    const currentDistance = view.camera.position.distanceTo(view.controls.target);
    const homeDirection = view.homePosition.clone().sub(view.homeTarget).normalize();
    const preservedHomePosition = view.homeTarget.clone().add(homeDirection.multiplyScalar(currentDistance));
    view.home = {
      fromPosition: view.camera.position.clone(),
      fromTarget: view.controls.target.clone(),
      toPosition: preservedHomePosition,
      start: performance.now(),
      duration: reduceMotion ? 1 : 1300,
    };
    view.resetting = true;
    view.controls.enabled = false;
    requestRender();
  };

  const stopAuto = (view) => {
    view.interacting = true;
    view.resetting = false;
    view.home = null;
    if (view.controls) view.controls.enabled = true;
    window.clearTimeout(view.idleTimer);
    requestRender();
  };

  const scheduleHome = (view) => {
    window.clearTimeout(view.idleTimer);
    view.idleTimer = window.setTimeout(() => startHome(view), 2600);
  };

  const tick = (now) => {
    const delta = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    views.forEach((view) => {
      if (!view.visible) return;

      if (view.home && view.controls) {
        const progress = Math.min(1, (now - view.home.start) / view.home.duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        view.camera.position.copy(view.home.fromPosition).lerp(view.home.toPosition, eased);
        view.controls.target.copy(view.home.fromTarget).lerp(view.homeTarget, eased);
        view.camera.lookAt(view.controls.target);
        if (progress >= 1) {
          view.home = null;
          view.resetting = false;
          view.interacting = false;
          view.controls.enabled = true;
        }
      } else {
        if (view.controls) view.controls.update();
        if (view.autoRotate && !view.interacting && !reduceMotion && view.controls) {
          const offset = view.camera.position.clone().sub(view.controls.target);
          offset.applyAxisAngle(UP, 0.0035 * delta * 60);
          view.camera.position.copy(view.controls.target).add(offset);
          view.camera.lookAt(view.controls.target);
        }
      }

      if (view.update) view.update(delta);
      view.renderer.render(view.scene, view.camera);
    });

    rafId = views.some((view) => view.visible)
      ? requestAnimationFrame(tick)
      : 0;
  };

  const createView = (host, root, options) => {
    const box = new THREE.Box3().setFromObject(root);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const scene = new THREE.Scene();
    addLights(scene, sphere.center, sphere.radius);
    scene.add(root);

    const focusOffset = options.focusOffset?.(sphere.radius) ?? new THREE.Vector3();
    const homeTarget = sphere.center.clone().add(focusOffset);
    const camera = new THREE.PerspectiveCamera(
      options.fov ?? 32,
      1,
      Math.max(0.01, sphere.radius / 100),
      sphere.radius * 30,
    );
    camera.position.copy(homeTarget).add(options.offset(sphere.radius));
    camera.lookAt(homeTarget);

    const renderer = createRenderer(host);
    const environment = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(environment, 0.04).texture;
    environment.dispose?.();
    pmrem.dispose();

    const view = {
      host,
      scene,
      camera,
      renderer,
      controls: null,
      visible: false,
      interacting: false,
      resetting: false,
      home: null,
      autoRotate: false,
      idleTimer: 0,
      homePosition: camera.position.clone(),
      homeTarget: homeTarget.clone(),
      update: null,
    };

    if (options.orbit) {
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(homeTarget);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.rotateSpeed = 0.7;
      controls.zoomSpeed = 0.75;
      controls.minDistance = sphere.radius * 1.25;
      controls.maxDistance = sphere.radius * 4.2;
      controls.minPolarAngle = Math.PI * 0.15;
      controls.maxPolarAngle = Math.PI * 0.85;
      controls.update();
      view.controls = controls;
      view.autoRotate = !reduceMotion;
    }

    resizeView(view);
    views.push(view);
    return view;
  };

  const bindHeroControls = (view, host) => {
    host.tabIndex = 0;
    const stop = () => stopAuto(view);
    const schedule = () => scheduleHome(view);

    ['pointerdown', 'touchstart'].forEach((type) => {
      host.addEventListener(type, stop, { passive: true });
    });
    host.addEventListener('wheel', stop, { passive: true });
    host.addEventListener('wheel', schedule, { passive: true });
    ['pointerup', 'pointercancel', 'touchend'].forEach((type) => {
      host.addEventListener(type, schedule, { passive: true });
    });

    host.addEventListener('keydown', (event) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      stopAuto(view);
      view.camera.updateMatrix();

      const offset = view.camera.position.clone().sub(view.controls.target);
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        offset.applyAxisAngle(UP, event.key === 'ArrowLeft' ? 0.14 : -0.14);
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        const right = new THREE.Vector3().setFromMatrixColumn(view.camera.matrix, 0);
        offset.applyAxisAngle(right, event.key === 'ArrowUp' ? 0.12 : -0.12);
      } else {
        const zoom = ['+', '='].includes(event.key) ? 0.88 : 1.12;
        const distance = THREE.MathUtils.clamp(
          offset.length() * zoom,
          view.controls.minDistance,
          view.controls.maxDistance,
        );
        offset.setLength(distance);
      }

      view.camera.position.copy(view.controls.target).add(offset);
      view.camera.lookAt(view.controls.target);
      scheduleHome(view);
    });
  };

  const initSection = async () => {
    const heroHost = section.querySelector('[data-sb-view="hero"]');
    const colorsHost = section.querySelector('[data-sb-view="colors"]');
    if (!heroHost || !colorsHost) return;

    try {
      const gltf = await new GLTFLoader().loadAsync('../assets/models/solar_band_v2.glb');
      const hero = buildModel(gltf.scene);
      const colorRoots = Object.keys(COLOR_VARIANTS).map(() => buildModel(gltf.scene));

      const spread = Math.max(hero.size.x * 1.7, 68);
      const colorGroup = new THREE.Group();
      colorRoots.forEach((entry, index) => {
        entry.root.position.x = (index - 1) * spread;
        entry.root.userData.targetScale = index === 0 ? 1.06 : 0.84;
        entry.root.userData.targetY = index === 0 ? 0 : -hero.size.y * 0.03;
        entry.root.scale.setScalar(entry.root.userData.targetScale);
        colorGroup.add(entry.root);
      });

      const heroView = createView(heroHost, hero.root, {
        orbit: true,
        fov: 40,
        offset: (radius) => new THREE.Vector3(radius * 0.06, radius * 0.08, radius * 7.5),
        focusOffset: () => new THREE.Vector3(0, 0, 0),
      });
      // El GLB trae una escala visual muy dominante; se reduce después de
      // calcular la cámara para que el reloj entre completo y quede centrado.
      hero.root.scale.setScalar(1.26);
      const colorView = createView(colorsHost, colorGroup, {
        orbit: false,
        fov: 30,
        offset: (radius) => new THREE.Vector3(radius * 0.08, radius * 0.05, radius * 3.35),
      });

      colorView.update = () => {
        colorRoots.forEach((entry) => {
          const scale = entry.root.userData.targetScale;
          scaleTemp.set(scale, scale, scale);
          entry.root.scale.lerp(scaleTemp, 0.12);
          entry.root.position.y += (entry.root.userData.targetY - entry.root.position.y) * 0.12;
        });
      };

      bindHeroControls(heroView, heroHost);

      const swatches = [...section.querySelectorAll('[data-sb-color]')];
      const colorName = section.querySelector('[data-sb-color-name]');
      const colorCarousel = section.querySelector('[data-color-carousel]');
      const colorCards = [...section.querySelectorAll('[data-sb-color-card]')];
      swatches.forEach((button, index) => {
        button.addEventListener('click', () => {
          const key = button.dataset.sbColor;
          swatches.forEach((item, itemIndex) => {
            const active = itemIndex === index;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-pressed', String(active));
          });
          if (colorName) colorName.textContent = COLOR_VARIANTS[key].label;
          colorCarousel?.setAttribute('data-active-color', key);
          colorCards.forEach((card) => {
            card.classList.toggle('is-active', card.dataset.sbColorCard === key);
          });
          colorRoots.forEach((entry, entryIndex) => {
            entry.root.userData.targetScale = entryIndex === index ? 1.06 : 0.84;
            entry.root.userData.targetY = entryIndex === index ? 0 : -hero.size.y * 0.03;
          });
          requestRender();
        });
      });

      const resizeObserver = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          const view = views.find((item) => item.host === entry.target);
          if (view) resizeView(view);
        });
      });
      views.forEach((view) => resizeObserver.observe(view.host));

      const visibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const view = views.find((item) => item.host === entry.target);
          if (!view) return;
          view.visible = entry.isIntersecting;
          if (view.visible) requestRender();
        });
      }, { threshold: 0.05 });
      views.forEach((view) => visibilityObserver.observe(view.host));

      syncViews = () => {
        views.forEach((view) => resizeView(view));
        requestRender();
      };
      syncViews();
    } catch (error) {
      console.error('Solar Band 3D:', error);
      showFallback(heroHost, 'Vista 3D no disponible en este navegador.');
      showFallback(colorsHost, 'Acabados no disponibles en este navegador.');
    }
  };

  const initObserver = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    initSection();
  }, { threshold: 0.01 });

  initObserver.observe(section);
}
