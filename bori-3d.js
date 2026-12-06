import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const sideLimit = THREE.MathUtils.degToRad(90);

// Demand-rendered viewer: no animation loop while idle, capped mobile resolution.
export async function mountBori(host) {
  let disposed=false, frame=0, model, lastX=0, yaw=0, animation=null;
  const abort=new AbortController(), {signal}=abort;
  const fallback=host.querySelector('img');
  let renderer;
  try {renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}
  catch {host.dataset.mode='fallback';host.setAttribute('aria-label','이 기기에서는 3D를 표시할 수 없어 원본 이미지를 보여드려요.');return {dispose(){}};}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.32;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');host.append(canvas);
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(-1.1,1.1,2.22,-.03,.1,20);
  camera.position.set(0,.07,6);camera.lookAt(0,0,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0xf4f3f2,2.7));
  const key=new THREE.DirectionalLight(0xffffff,2.1);key.position.set(-3,5,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0xf5f9ff,1.45);fill.position.set(3,2,2);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xffffff,.85);rim.position.set(1,4,-3);scene.add(rim);
  function draw(){frame=0;if(disposed||!model)return;model.rotation.y=yaw;renderer.render(scene,camera);host.dataset.angle=String(Math.round(((yaw*180/Math.PI)%360+360)%360));}
  function requestDraw(){if(!frame&&!disposed)frame=requestAnimationFrame(draw);}
  function fitModel() {
    if (!model) return;
    const size = model.userData.dimensions;
    const diameter = Math.hypot(size.x, size.z);
    model.scale.setScalar(0.94 * Math.min((camera.right-camera.left)/diameter, (camera.top-camera.bottom)/size.y));
    model.userData.floorOffset = camera.bottom * 0.94 + size.y * model.scale.y / 2;
    model.position.y = model.userData.floorOffset;
  }
  function resize(){const {width,height}=host.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height,false);const halfH=1.14,halfW=halfH*width/height;camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();fitModel();requestDraw();}
  const observer=new ResizeObserver(resize);observer.observe(host);
  function stop(){if(animation)cancelAnimationFrame(animation);animation=null;if(model)model.position.y=model.userData.floorOffset;}
  function change(delta){stop();yaw=THREE.MathUtils.clamp(yaw+delta,-sideLimit,sideLimit);requestDraw();}
  let pointer=null, startX=0, startY=0, moved=false;
  host.addEventListener('pointerdown', e => {
    if (!model || !e.isPrimary || e.button !== 0) return;
    stop(); pointer=e.pointerId; startX=lastX=e.clientX; startY=e.clientY; moved=false;
    host.setPointerCapture(pointer);
  }, {signal});
  host.addEventListener('pointermove', e => {
    if (e.pointerId !== pointer) return;
    if (!moved && Math.hypot(e.clientX-startX,e.clientY-startY) < 7) return;
    moved=true; host.classList.add('dragging'); change((e.clientX-lastX)*.018); lastX=e.clientX;
  }, {signal});
  function end(e) {
    if (e.pointerId !== pointer) return;
    pointer=null; host.classList.remove('dragging');
    if (e.type === 'pointerup' && !moved && Math.hypot(e.clientX-startX,e.clientY-startY)<7) toggle();
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) host.addEventListener(event,end,{signal});
  host.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat && model) toggle(); }
  }, {signal});
  host.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home'){stop();yaw=0;requestDraw();}else change(e.key==='ArrowLeft'?-.25:.25);}},{signal});
  const api={
    turn() {
      if (!model) return;
      stop();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        yaw = yaw === 0 ? sideLimit : yaw > 0 ? -sideLimit : 0;
        requestDraw();
        return;
      }
      const firstSide = yaw > 0 ? -sideLimit : sideLimit;
      const stops = [yaw, firstSide, -firstSide, 0];
      const started = performance.now();
      function sweep(now) {
        if (disposed) return;
        const progress = Math.min((now - started) / 1050, 3);
        const leg = Math.min(Math.floor(progress), 2);
        const t = progress - leg;
        yaw = THREE.MathUtils.lerp(stops[leg], stops[leg + 1], t*t*(3-2*t));
        draw();
        animation = progress < 3 ? requestAnimationFrame(sweep) : null;
      }
      animation = requestAnimationFrame(sweep);
    },
    pet(){if(!model)return;stop();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const t0=performance.now();function tick(t){if(disposed)return;const p=Math.min(1,(t-t0)/600);model.position.y=model.userData.floorOffset+Math.sin(p*Math.PI)*.045;draw();animation=p<1?requestAnimationFrame(tick):null;}animation=requestAnimationFrame(tick);},
    dispose() {
      if (disposed) return;
      disposed=true; stop(); abort.abort(); observer.disconnect();
      if(frame) cancelAnimationFrame(frame);
      for (const group of cache) if(group) release(group);
      renderer.dispose(); canvas.remove();
    }
  };
  const files=['bori-default.glb','bori-white-kitten.glb'];
  const cache=[], pending=[];
  let desired=0;
  function release(group) {
    const textures=new Set(), materials=new Set();
    group.traverse(n=>{
      n.geometry?.dispose();
      if(n.material) for(const m of [].concat(n.material)) materials.add(m);
    });
    for(const m of materials) {
      for(const v of Object.values(m)) if(v?.isTexture) textures.add(v);
      m.dispose();
    }
    for(const t of textures) {t.source?.data?.close?.(); t.dispose();}
  }
  async function show(index) {
    host.setAttribute('aria-busy','true');
    try {
      if (!pending[index] && !cache[index]) {
        pending[index]=new GLTFLoader().loadAsync(new URL('./models/'+files[index],import.meta.url).href).then(gltf=>{
          if(disposed){release(gltf.scene); return;}
          const box=new THREE.Box3().setFromObject(gltf.scene), center=box.getCenter(new THREE.Vector3());
          const group=new THREE.Group();
          gltf.scene.position.sub(center); group.add(gltf.scene);
          group.userData.dimensions=box.getSize(new THREE.Vector3());
          cache[index]=group;
        }).finally(()=>{pending[index]=null;});
      }
      await pending[index];
      if (disposed || desired!==index) return;
      stop(); if(model) scene.remove(model);
      model=cache[index]; scene.add(model); resize(); draw();
      fallback.hidden=true; host.dataset.mode='3d'; host.dataset.model=files[index];
      host.setAttribute('aria-pressed',String(index===1));
      host.setAttribute('aria-label','보리 모습 바꾸기. 좌우로 드래그하거나 방향키로 회전할 수 있어요.');
    } catch(error) {
      if(disposed || desired!==index) return;
      desired=model===cache[1] && model ? 1 : 0;
      if(!model){host.dataset.mode='fallback';host.setAttribute('aria-label','3D를 불러오지 못해 보리 사진을 보여드려요.');}
      console.warn('Bori model unavailable',error);
    } finally {
      if(!disposed && (desired===index || !pending[desired])) host.removeAttribute('aria-busy');
    }
  }
  function toggle(){desired=1-desired;void show(desired);}
  void show(0);
  return api;
}
