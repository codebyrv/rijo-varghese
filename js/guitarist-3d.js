import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const container = document.getElementById("scrollGuitarist");
const canvas = document.getElementById("guitaristCanvas");

if (!container || !canvas)
    throw new Error("The 3D guitarist container or canvas is missing.");

const scene = new THREE.Scene();
const isMobileQuality =
    window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
const targetFrameInterval = isMobileQuality ? 1000 / 30 : 0;
const camera = new THREE.PerspectiveCamera(
    35,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

camera.position.set(0, 1.1, 4.5);

const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isMobileQuality,
    powerPreference: isMobileQuality ? "low-power" : "high-performance"
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, isMobileQuality ? 1 : 1.5)
);
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = !isMobileQuality;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

scene.add(new THREE.HemisphereLight(0xfff4e8, 0x35414a, 1.7));

const keyLight = new THREE.DirectionalLight(0xffffff, 3);
keyLight.position.set(3, 5, 5);
keyLight.castShadow = !isMobileQuality;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xa7e8c3, 1.4);
rimLight.position.set(-3, 2, -4);
scene.add(rimLight);

if (!isMobileQuality) {
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(3, 3),
        new THREE.ShadowMaterial({
            color: 0x101417,
            opacity: 0.18
        })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.25;
    ground.receiveShadow = true;
    scene.add(ground);
}

const character = new THREE.Group();
scene.add(character);

let guitarist;
let mixer;
let scrollProgress = 0;
const clock = new THREE.Clock();
const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)");
let animationFrame = 0;
let lastFrameTime = 0;

const loader = new GLTFLoader();
const modelUrl = new URL("../models/guitarist-rigged.glb", import.meta.url);
const strumAxis = new THREE.Vector3(1, 0, 0);
const fretAxis = new THREE.Vector3(0, 0, 1);
const strumRotation = new THREE.Quaternion();
const fretRotation = new THREE.Quaternion();
let strumHand;
let strumForearm;
let fretHand;
let head;
let upperSpine;
let boneRestPoses;

loader.load(
    modelUrl.href,
    gltf => {
        guitarist = gltf.scene;
        guitarist.updateMatrixWorld(true);

        const bounds = new THREE.Box3().setFromObject(guitarist);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());

        if (!Number.isFinite(size.y) || size.y <= 0) {
            console.error(
                "The guitarist model has invalid dimensions:",
                modelUrl.href
            );
            return;
        }

        guitarist.position.sub(center);
        guitarist.scale.setScalar(2.5 / size.y);
        guitarist.traverse(object => {
            if (object.isMesh) {
                object.castShadow = !isMobileQuality;
                object.receiveShadow = !isMobileQuality;
            }
        });

        strumHand = guitarist.getObjectByName("RightHand");
        strumForearm = guitarist.getObjectByName("RightForeArm");
        fretHand = guitarist.getObjectByName("LeftHand");
        head = guitarist.getObjectByName("Head");
        upperSpine = guitarist.getObjectByName("Spine02");
        boneRestPoses = new Map(
            [strumHand, strumForearm, fretHand, head, upperSpine]
                .filter(Boolean)
                .map(bone => [bone, bone.quaternion.clone()])
        );

        character.add(guitarist);

        const walkClip =
            gltf.animations.find(clip =>
                /walk/i.test(clip.name)
            );
        const playingClip =
            gltf.animations.find(clip =>
                /playing|guitar/i.test(clip.name)
            );
        const movementClip =
            walkClip || playingClip || gltf.animations[0];

        if (movementClip) {
            mixer = new THREE.AnimationMixer(guitarist);
            const action = mixer.clipAction(movementClip);
            action.setLoop(THREE.LoopRepeat, Infinity);
            action.play();

            if (!walkClip) {
                console.warn(
                    "The guitarist GLB has no walk animation; using its available animation instead."
                );
            }

            if (!playingClip) {
                console.info(
                    "The guitarist GLB has no dedicated playing animation; subtle hand motion is added to its walk cycle."
                );
            }
        } else {
            console.warn(
                "The guitarist GLB has no animation clips; using subtle procedural hand and body motion."
            );
        }

        renderer.render(scene, camera);
        startAnimation();
    },
    undefined,
    error => {
        console.error(
            `Could not load ${modelUrl.pathname}. Add the guitarist GLB at that path.`,
            error
        );
    }
);

window.addEventListener("scroll", () => {
    const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

    scrollProgress = maxScroll > 0
        ? window.scrollY / maxScroll
        : 0;
}, { passive: true });

function resizeRenderer() {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

window.addEventListener("resize", resizeRenderer);

const resizeObserver = new ResizeObserver(resizeRenderer);
resizeObserver.observe(container);

function animate() {
    animationFrame = window.requestAnimationFrame(animate);

    const now = performance.now();

    if (
        targetFrameInterval &&
        now - lastFrameTime < targetFrameInterval
    )
        return;

    lastFrameTime = now;
    const delta = Math.min(clock.getDelta(), 0.05);

    if (mixer)
        mixer.update(delta);

    if (guitarist) {
        const time = clock.elapsedTime;
        applyBoneMotion(
            strumHand,
            strumRotation,
            strumAxis,
            Math.sin(time * 17) * 0.14
        );
        applyBoneMotion(
            strumForearm,
            strumRotation,
            strumAxis,
            Math.sin(time * 17) * 0.05
        );
        applyBoneMotion(
            fretHand,
            fretRotation,
            fretAxis,
            Math.sin(time * 4.5) * 0.045
        );
        applyBoneMotion(
            head,
            fretRotation,
            fretAxis,
            Math.sin(time * 1.8) * 0.025
        );
        applyBoneMotion(
            upperSpine,
            strumRotation,
            strumAxis,
            Math.sin(time * 2.2) * 0.018
        );

        character.rotation.y = THREE.MathUtils.damp(
            character.rotation.y,
            Math.sin(scrollProgress * Math.PI * 2) * 0.2,
            4,
            delta
        );

        character.position.y = THREE.MathUtils.damp(
            character.position.y,
            Math.sin(scrollProgress * Math.PI * 4) * 0.05 +
                Math.sin(time * 2) * 0.012,
            4,
            delta
        );
    }

    renderer.render(scene, camera);
}

function applyBoneMotion(bone, rotation, axis, angle) {
    if (!bone)
        return;

    if (!mixer && boneRestPoses.has(bone))
        bone.quaternion.copy(boneRestPoses.get(bone));

    rotation.setFromAxisAngle(axis, angle);
    bone.quaternion.multiply(rotation);
}

function startAnimation() {
    if (guitarist && !animationFrame && !prefersReducedMotion.matches)
        animationFrame = window.requestAnimationFrame(animate);
}

function handleMotionPreferenceChange() {
    if (prefersReducedMotion.matches) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        renderer.render(scene, camera);
        return;
    }

    startAnimation();
}

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        return;
    }

    startAnimation();
});

prefersReducedMotion.addEventListener(
    "change",
    handleMotionPreferenceChange
);
