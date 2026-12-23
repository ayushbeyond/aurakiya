# Packaging studio (`/packaging/`)

Interactive 3D page for reviewing packaging options. Nothing on the site links to it and it carries `noindex,nofollow`. No build step.

- `studio.js`: options, materials, poses, camera and interface. 1 unit = 1 cm, fronts face +Z.
- `models/`: GLB parts named `P_body`, `P_cap`, `P_ring`, `P_cart`, `P_seat`, `P_pump`, in 50 and 30 mL.
- `art/`: print artwork. `img/`: thumbnails and rendered stills.
- `vendor/three.js`: Three.js r170 (MIT) with OrbitControls, GLTFLoader and MeshoptDecoder, bundled with esbuild.
- Every choice is stored in the address after `#`, so a link opens the same option.

All dimensions are estimates until the manufacturer's CAD arrives.
