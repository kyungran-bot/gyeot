import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// Demand-rendered viewer: no animation loop while idle, capped mobile resolution.
export async function mountBori(host) {
  let disposed=false, frame=0, model, dragging=false, lastX=0, yaw=0, animation=null;
  const abort=new AbortController(), {signal}=abort;
  const fallback=host.querySelector('img');
  let renderer;
  try {renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}
  catch {host.dataset.mode='fallback';host.setAttribute('aria-label','이 기기에서는 3D를 표시할 수 없어 원본 이미지를 보여드려요.');return {dispose(){}};}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');host.append(canvas);
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(-1.1,1.1,2.22,-.03,.1,20);
  camera.position.set(0,1.15,6);camera.lookAt(0,1.08,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0xb3a291,.9));
  const key=new THREE.DirectionalLight(0xfff4e9,1.2);key.position.set(-3,5,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0xe4efff,.35);fill.position.set(3,2,2);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xffffff,.5);rim.position.set(1,4,-3);scene.add(rim);
  function draw(){frame=0;if(disposed||!model)return;model.rotation.y=yaw;renderer.render(scene,camera);host.dataset.angle=String(Math.round(((yaw*180/Math.PI)%360+360)%360));}
  function requestDraw(){if(!frame&&!disposed)frame=requestAnimationFrame(draw);}
  function resize(){const {width,height}=host.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height,false);const halfH=1.14,halfW=halfH*width/height;camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();requestDraw();}
  const observer=new ResizeObserver(resize);observer.observe(host);
  function stop(){if(animation)cancelAnimationFrame(animation);animation=null;if(model)model.position.y=0;}
  function change(delta){stop();yaw+=delta;requestDraw();}
  host.addEventListener('pointerdown',e=>{if(!model||e.button>0)return;stop();dragging=true;lastX=e.clientX;host.setPointerCapture(e.pointerId);host.classList.add('dragging');},{signal});
  host.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX;lastX=e.clientX;change(dx*.018);},{signal});
  const end=()=>{dragging=false;host.classList.remove('dragging');};
  host.addEventListener('pointerup',end,{signal});host.addEventListener('pointercancel',end,{signal});host.addEventListener('lostpointercapture',end,{signal});
  host.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home'){yaw=0;requestDraw();}else change(e.key==='ArrowLeft'?-.25:.25);}},{signal});
  const api={
    turn(){if(!model)return;stop();const start=yaw,duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1800,t0=performance.now();function tick(t){if(disposed)return;const p=duration?Math.min(1,(t-t0)/duration):1;yaw=start+Math.PI*2*(p*p*(3-2*p));draw();animation=p<1?requestAnimationFrame(tick):null;}animation=requestAnimationFrame(tick);},
    pet(){if(!model)return;stop();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const t0=performance.now();function tick(t){if(disposed)return;const p=Math.min(1,(t-t0)/600);model.position.y=Math.sin(p*Math.PI)*.045;draw();animation=p<1?requestAnimationFrame(tick):null;}animation=requestAnimationFrame(tick);},
    dispose(){disposed=true;stop();abort.abort();observer.disconnect();if(frame)cancelAnimationFrame(frame);scene.traverse(n=>{n.geometry?.dispose();if(n.material){const ms=Array.isArray(n.material)?n.material:[n.material];ms.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)v.dispose();});m.userData?.coatTexture?.dispose();m.dispose();});}});renderer.dispose();canvas.remove();}
  };
  try{
    const gltf=await new GLTFLoader().loadAsync(new URL('./models/bori-simplified.glb?v=4',import.meta.url).href);
    if(disposed||!host.isConnected){gltf.scene.traverse(n=>{n.geometry?.dispose();if(n.material){const ms=Array.isArray(n.material)?n.material:[n.material];ms.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)v.dispose();});m.userData?.coatTexture?.dispose();m.dispose();});}});api.dispose();return api;}
    model=gltf.scene;
    // Blend projected face into the inferred coat continuously around the sides.
    // Both surfaces share projection UVs so there is no hard material boundary.
    const surfaces=[];model.traverse(n=>{if(n.isMesh&&n.material?.map)surfaces.push(n);});
    const face=surfaces.find(n=>n.material.name==='Reference face and coat projection');
    const back=surfaces.find(n=>n.material.name==='Continuous longhair back coat');
    if(face&&back){
      const coatMap=back.material.map,mat=new THREE.MeshBasicMaterial({map:face.material.map});
      mat.onBeforeCompile=shader=>{
        shader.uniforms.boriCoat={value:coatMap};
        shader.vertexShader='varying vec3 boriNormal; varying vec3 boriPosition;\n'+shader.vertexShader;
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n boriNormal=normal; boriPosition=position;');
        shader.fragmentShader='uniform sampler2D boriCoat; varying vec3 boriNormal; varying vec3 boriPosition;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
          vec3 bn=normalize(boriNormal);
          float frontWeight=smoothstep(0.05,0.65,bn.z);
          vec2 coatUV=vec2(boriPosition.x*0.65+0.5,1.0-boriPosition.y*0.43);
          vec3 coatColor=texture2D(boriCoat,coatUV).rgb;
          float softShade=0.88+0.12*max(0.0,dot(bn,normalize(vec3(-0.5,0.8,0.4))));
          diffuseColor.rgb=mix(coatColor*softShade,diffuseColor.rgb,frontWeight);
        `);
      };
      const previous=[face.material,back.material];face.material=mat;back.material=mat;
      mat.userData.coatTexture=coatMap;previous.forEach(m=>m.dispose());
    }
    scene.add(model);resize();draw();fallback.hidden=true;host.dataset.mode='3d';
    host.setAttribute('aria-label','보리 3D 모델. 좌우로 드래그하거나 방향키로 360도 회전, Home 키로 정면 보기');
  }catch(error){host.dataset.mode='fallback';canvas.hidden=true;host.setAttribute('aria-label','3D를 불러오지 못해 원본 보리를 보여드려요.');console.warn('Bori 3D model unavailable',error);}
  return api;
}
