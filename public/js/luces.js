// Sol con sombras y faro de noche. Rehacer el mapa de sombras en cada cuadro es lo más caro del juego en placas integradas: el área es justa y va corrida hacia adelante
import * as THREE from '../lib/three.module.js';
const R = 48, ADELANTE = 28, MAPA = [512, 1024, 1536]; // medio lado del área con sombra, cuánto se adelanta al auto y tamaño del mapa por calidad (metros, píxeles)
// filtro de 4 muestras interpoladas en lugar de 17: el borde sale igual de parejo y cada píxel cuesta mucho menos
{ const s = THREE.ShaderChunk.shadowmap_pars_fragment, a = s.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), b = s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', a);
  if (a > 0 && b > a) THREE.ShaderChunk.shadowmap_pars_fragment = s.slice(0, a) + `#if defined( SHADOWMAP_TYPE_PCF )
      vec2 tx = vec2( 1.0 ) / shadowMapSize, q = shadowCoord.xy * shadowMapSize - 0.5, f = fract( q ), uv = ( floor( q ) + 0.5 ) * tx;
      shadow = mix(
        mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( tx.x, 0.0 ), shadowCoord.z ), f.x ),
        mix( texture2DCompare( shadowMap, uv + vec2( 0.0, tx.y ), shadowCoord.z ), texture2DCompare( shadowMap, uv + tx, shadowCoord.z ), f.x ), f.y );
    ` + s.slice(b); }
export function crearSol() { const sol = new THREE.DirectionalLight(0xffffff, 2); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 300 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .06; return sol; }
export function calidadSombras(ren, sol, cal) { ren.shadowMap.enabled = cal > 0; ren.shadowMap.type = THREE.PCFShadowMap; const s = MAPA[cal]; if (sol.shadow.mapSize.x !== s) { sol.shadow.mapSize.set(s, s); sol.shadow.map?.dispose(); sol.shadow.map = null; } }
// p: el auto que se mira; dx, dz: hacia dónde apunta la cámara. Se mueve de a píxeles enteros del mapa, para que los bordes no titilen
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), C = new THREE.Vector3(), ARRIBA = new THREE.Vector3(0, 1, 0);
export function moverSol(sol, dir, p, dx, dz) { const d = Math.hypot(dx, dz) || 1, t = 2 * R / sol.shadow.mapSize.x; C.set(p.x + dx / d * ADELANTE, p.y, p.z + dz / d * ADELANTE); Z.copy(dir).normalize(); X.crossVectors(ARRIBA, Z).normalize(); Y.crossVectors(Z, X); const a = C.dot(X), b = C.dot(Y); C.addScaledVector(X, Math.round(a / t) * t - a).addScaledVector(Y, Math.round(b / t) * t - b); sol.target.position.copy(C); sol.position.copy(C).addScaledVector(Z, 150); }
