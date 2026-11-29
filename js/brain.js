
function initBrain(){
 const canvas=document.getElementById("brainCanvas"),status=document.getElementById("brainStatus");
 if(!window.THREE||!window.THREE.OBJLoader){status.textContent="3D engine unavailable — check internet connection";return}
 const THREE=window.THREE,scene=new THREE.Scene();scene.background=new THREE.Color(0x08131e);
 const camera=new THREE.PerspectiveCamera(38,canvas.clientWidth/canvas.clientHeight,.1,4000);camera.position.set(0,0,390);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);renderer.outputEncoding=THREE.sRGBEncoding;
 scene.add(new THREE.HemisphereLight(0xb8edff,0x142033,1.5));
 const key=new THREE.DirectionalLight(0xffffff,2.3);key.position.set(160,180,240);scene.add(key);
 const rim=new THREE.PointLight(0x38d8ee,2.2,900);rim.position.set(-180,30,-100);scene.add(rim);
 const fill=new THREE.PointLight(0x608bff,1.1,800);fill.position.set(100,-130,140);scene.add(fill);
 const group=new THREE.Group();scene.add(group);
 try{
   const loader=new THREE.OBJLoader();const obj=loader.parse(window.REYOU_BRAIN_OBJ);
   const tex=new THREE.TextureLoader().load("assets/brain_diffuse.png");tex.encoding=THREE.sRGBEncoding;
   const mat=new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.76,metalness:.02});
   obj.traverse(o=>{if(o.isMesh){o.material=mat;o.geometry.computeVertexNormals()}});
   const box=new THREE.Box3().setFromObject(obj),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
   obj.position.sub(center);let scale=245/Math.max(size.x,size.y,size.z);obj.scale.setScalar(scale);
   // OBJ coordinate conventions vary; orient the long axis horizontally for a lateral anatomical view.
   obj.rotation.x=-Math.PI/2;group.add(obj);
   const edges=new THREE.Box3().setFromObject(group);const actual=edges.getSize(new THREE.Vector3());camera.position.set(0,0,Math.max(actual.x,actual.y,actual.z)*2.15);
   status.textContent="ANATOMICAL MESH LOADED · "+(obj.children.length||"3D")+" OBJECTS";
 }catch(e){status.textContent="Brain model could not load: "+e.message;console.error(e)}
 let dragging=false,px=0,py=0,rx=-.12,ry=.45,zoom=1;
 canvas.addEventListener("pointerdown",e=>{dragging=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener("pointerup",()=>dragging=false);canvas.addEventListener("pointercancel",()=>dragging=false);
 canvas.addEventListener("pointermove",e=>{if(!dragging)return;ry+=(e.clientX-px)*.008;rx+=(e.clientY-py)*.008;px=e.clientX;py=e.clientY});
 canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.65,Math.min(2.4,zoom*(e.deltaY>0?.92:1.08)))},{passive:false});
 document.getElementById("rotateBrain").onclick=()=>{rx=0;ry=0};
 document.getElementById("brainFront").onclick=()=>{rx=0;ry=0};
 document.getElementById("brainSide").onclick=()=>{rx=0;ry=Math.PI/2};
 document.getElementById("brainTop").onclick=()=>{rx=-Math.PI/2;ry=0};
 function animate(){requestAnimationFrame(animate);group.rotation.set(rx,ry,0);group.scale.setScalar(zoom);renderer.render(scene,camera)}
 animate();
 new ResizeObserver(()=>{let w=canvas.clientWidth,h=canvas.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}).observe(canvas);
}
