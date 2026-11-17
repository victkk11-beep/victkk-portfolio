import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export default function Sculpture({reduced}:{reduced:boolean}){
 const host=useRef<HTMLDivElement>(null);const [failed,setFailed]=useState(false);
 useEffect(()=>{
  if(!host.current)return;
  const el=host.current;let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{setFailed(true);return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(0,.05,9.7);
  const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
  scene.add(new THREE.AmbientLight(0xffffff,1.5));
  const key=new THREE.DirectionalLight(0xffffff,4);key.position.set(-3,5,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xd9e4f1,3);rim.position.set(4,0,2);scene.add(rim);
  const shape=new THREE.Shape();const outline=[[-1.8,1.8],[-.84,1.8],[.05,-.65],[.93,1.8],[1.85,1.8],[.48,-1.85],[-.44,-1.85]];
  outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const geo=new THREE.ExtrudeGeometry(shape,{depth:.58,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.075,bevelThickness:.075,curveSegments:8});geo.translate(0,0,-.29);
  const material=new THREE.MeshPhysicalMaterial({color:0xb0b5b8,metalness:1,roughness:.46,anisotropy:.65});
  const group=new THREE.Group();const mesh=new THREE.Mesh(geo,material);group.add(mesh);scene.add(group);
  const lineMaterial=new THREE.LineBasicMaterial({color:0x1c1d20,transparent:true,opacity:.42});
  // MZ lives within the V's two front facets, rather than changing its silhouette.
  const left=[[-1.48,1.32],[-1.1,.36],[-1.17,1.09],[-.72,.52],[-1.04,1.32]];
  const right=[[.94,1.3],[1.42,1.3],[.55,-.06],[1,-.06]];
  for(const points of [left,right]){const geometry=new THREE.BufferGeometry().setFromPoints(points.map(([x,y])=>new THREE.Vector3(x,y,.373)));group.add(new THREE.Line(geometry,lineMaterial))}
  const contour=new THREE.LineSegments(new THREE.EdgesGeometry(geo,35),new THREE.LineBasicMaterial({color:0xe9eaeb,transparent:true,opacity:.12}));group.add(contour);
  group.rotation.set(.1,-.36,-.13);
  let targetX=.1,targetY=-.36,frame=0,visible=true,disposed=false;
  function render(){frame=0;if(disposed||!visible||document.hidden)return;group.rotation.x+=(targetX-group.rotation.x)*.09;group.rotation.y+=(targetY-group.rotation.y)*.09;renderer.render(scene,camera);if(Math.abs(targetX-group.rotation.x)+Math.abs(targetY-group.rotation.y)>.0003)frame=requestAnimationFrame(render)}
  function draw(){if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(render)}
  const resize=new ResizeObserver(()=>{const {width,height}=el.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();draw()});resize.observe(el);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw();else{cancelAnimationFrame(frame);frame=0}},{threshold:0});observer.observe(el);
  function pointer(e:PointerEvent){if(reduced||e.pointerType==='touch')return;const r=el.getBoundingClientRect();targetX=.1+(e.clientY-r.top-r.height/2)/r.height*.16;targetY=-.36+(e.clientX-r.left-r.width/2)/r.width*.36;draw()}
  function leave(){targetX=.1;targetY=-.36;draw()}
  function visibility(){if(document.hidden){cancelAnimationFrame(frame);frame=0}else draw()}
  function loss(e:Event){e.preventDefault();setFailed(true)}
  el.addEventListener('pointermove',pointer);el.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',visibility);renderer.domElement.addEventListener('webglcontextlost',loss);draw();
  return()=>{disposed=true;cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();el.removeEventListener('pointermove',pointer);el.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('webglcontextlost',loss);group.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Line){obj.geometry.dispose();if(Array.isArray(obj.material))obj.material.forEach(m=>m.dispose());else obj.material.dispose()}});env.dispose();renderer.dispose();renderer.domElement.remove()};
 },[reduced]);
 return <div className={`sculpture${failed?' sculpture-failed':''}`} ref={host} role="img" aria-label="V — MZ">{failed&&<span className="flat-v">V</span>}</div>
}
