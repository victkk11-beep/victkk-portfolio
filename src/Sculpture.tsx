import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import model from './v-mesh.json';

export default function Sculpture({reduced}:{reduced:boolean}){
 const host=useRef<HTMLDivElement>(null);const [failed,setFailed]=useState(false);
 useEffect(()=>{
  if(!host.current)return;
  const el=host.current;let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{setFailed(true);return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.8;el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(0,.05,9.7);
  const pmrem=new THREE.PMREMGenerator(renderer);const studio=new THREE.Scene();studio.background=new THREE.Color(0x898b8b);
  const panelGeometry=new THREE.PlaneGeometry(1,1);const panelMaterial=new THREE.MeshBasicMaterial({color:new THREE.Color(1.4,1.4,1.4),side:THREE.DoubleSide});
  for(const [x,y,z,w,h] of [[-4,3,3,3,7],[4,2,1,2.5,6],[0,6,-2,7,2],[-1,1,-5,1,7]]){const panel=new THREE.Mesh(panelGeometry,panelMaterial);panel.position.set(x,y,z);panel.scale.set(w,h,1);panel.lookAt(0,0,0);studio.add(panel)}
  const env=pmrem.fromScene(studio,.2);scene.environment=env.texture;panelGeometry.dispose();panelMaterial.dispose();pmrem.dispose();
  scene.add(new THREE.AmbientLight(0xfff8f0,.42));
  const key=new THREE.PointLight(0xfff8ef,75);key.position.set(-3,4,5);scene.add(key);
  const fill=new THREE.PointLight(0xffffff,24);fill.position.set(4,1,4);scene.add(fill);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(model.positions,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(model.normals,3));
  const material=new THREE.MeshStandardMaterial({color:0xe3e5e3,metalness:.68,roughness:.58,envMapIntensity:1.25,side:THREE.DoubleSide});
  const group=new THREE.Group();const mesh=new THREE.Mesh(geo,material);group.add(mesh);scene.add(group);
  const lineMaterial=new THREE.LineBasicMaterial({color:0x45494a,transparent:true,opacity:.27});
  // MZ lives within the V's two front facets, rather than changing its silhouette.
  const left=[[-1.20,.91],[-1.28,1.18],[-1.12,1.04],[-1.06,1.18],[-.98,.91]];
  const right=[[.98,1.18],[1.23,1.18],[1.03,.91],[1.28,.91]];
  const ray=new THREE.Raycaster();
  for(const points of [left,right]){const surface=points.map(([x,y])=>{ray.set(new THREE.Vector3(x,y,2),new THREE.Vector3(0,0,-1));const hit=ray.intersectObject(mesh)[0];return new THREE.Vector3(x,y,(hit?.point.z??.4)+.006)});const geometry=new THREE.BufferGeometry().setFromPoints(surface);group.add(new THREE.Line(geometry,lineMaterial))}
  group.rotation.set(.02,-.12,0);
  let targetX=.02,targetY=-.12,frame=0,visible=true,disposed=false;
  function render(){frame=0;if(disposed||!visible||document.hidden)return;group.rotation.x+=(targetX-group.rotation.x)*.09;group.rotation.y+=(targetY-group.rotation.y)*.09;renderer.render(scene,camera);if(Math.abs(targetX-group.rotation.x)+Math.abs(targetY-group.rotation.y)>.0003)frame=requestAnimationFrame(render)}
  function draw(){if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(render)}
  const resize=new ResizeObserver(()=>{const {width,height}=el.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();draw()});resize.observe(el);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw();else{cancelAnimationFrame(frame);frame=0}},{threshold:0});observer.observe(el);
  function pointer(e:PointerEvent){if(reduced||e.pointerType==='touch')return;const r=el.getBoundingClientRect();targetX=.02+(e.clientY-r.top-r.height/2)/r.height*.1;targetY=-.12+(e.clientX-r.left-r.width/2)/r.width*.18;draw()}
  function leave(){targetX=.02;targetY=-.12;draw()}
  function visibility(){if(document.hidden){cancelAnimationFrame(frame);frame=0}else draw()}
  function loss(e:Event){e.preventDefault();setFailed(true)}
  el.addEventListener('pointermove',pointer);el.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',visibility);renderer.domElement.addEventListener('webglcontextlost',loss);draw();
  return()=>{disposed=true;cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();el.removeEventListener('pointermove',pointer);el.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('webglcontextlost',loss);group.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Line){obj.geometry.dispose();if(Array.isArray(obj.material))obj.material.forEach(m=>m.dispose());else obj.material.dispose()}});env.dispose();renderer.dispose();renderer.domElement.remove()};
 },[reduced]);
 return <div className={`sculpture${failed?' sculpture-failed':''}`} ref={host} role="img" aria-label="V — MZ">{failed&&<span className="flat-v">V</span>}</div>
}
