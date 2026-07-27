"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Pause, Play, RotateCcw } from "lucide-react";

class ViewerBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<ViewerFallback message="3D 뷰어를 불러오지 못했습니다."/>:this.props.children}
}

function ViewerFallback({message="이 환경에서는 WebGL을 사용할 수 없습니다."}:{message?:string}) {
  return <div className="viewer-fallback"><div className="fallback-ramp"/><b>{message}</b><span>도면 기반 대체 화면을 표시합니다.</span></div>;
}

function GarageModel({selected,autoRotate}:{selected:string;autoRotate:boolean}) {
  const group=useRef<THREE.Group>(null);
  useFrame((_,delta)=>{if(autoRotate&&group.current) group.current.rotation.y+=delta*(Math.PI*2/25)});
  const columns=[] as ReactNode[];
  for(let x=-5;x<=5;x+=2.5) for(let z=-3;z<=3;z+=3) columns.push(<mesh key={`${x}-${z}`} position={[x,1.2,z]}><boxGeometry args={[.34,2.4,.34]}/><meshStandardMaterial color="#526274"/></mesh>);
  return <group ref={group}>
    <mesh position={[0,-.12,0]}><boxGeometry args={[12,.22,8]}/><meshStandardMaterial color="#152538" roughness={.85}/></mesh>
    {columns}
    <group rotation={[0,0,-.12]} position={[0,.35,0]}>
      <mesh><boxGeometry args={[7,.28,2.2]}/><meshStandardMaterial color={selected==="drain"?"#2877d4":"#31516c"}/></mesh>
      <mesh position={[0,.18,-1.02]}><boxGeometry args={[7,.12,.16]}/><meshStandardMaterial color="#5c7188"/></mesh>
      <mesh position={[0,.18,1.02]}><boxGeometry args={[7,.12,.16]}/><meshStandardMaterial color="#5c7188"/></mesh>
      <mesh position={[3.1,.25,0]}><boxGeometry args={[.26,.18,2]}/><meshStandardMaterial color={selected==="drain"?"#58a9ff":"#274760"}/></mesh>
    </group>
    <mesh position={[1,.25,-2.25]} rotation={[0,.2,0]}><boxGeometry args={[2.2,.08,.14]}/><meshStandardMaterial color={selected==="gate"?"#b48bff":"#65809a"}/></mesh>
    <gridHelper args={[18,18,"#294765","#172b40"]}/>
    <Html position={[3.25,1.05,0]} center><span className="object-tag">램프 종점</span></Html>
  </group>;
}

export function BIMViewer({selected}:{selected:string}) {
  const [supported,setSupported]=useState<boolean|null>(null);
  const [auto,setAuto]=useState(true);
  const idleTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>{
    try{const canvas=document.createElement("canvas");setSupported(Boolean(canvas.getContext("webgl2")||canvas.getContext("webgl")))}catch{setSupported(false)}
    return()=>{if(idleTimer.current)clearTimeout(idleTimer.current)};
  },[]);
  const pauseForUser=()=>{
    setAuto(false);
    if(idleTimer.current)clearTimeout(idleTimer.current);
    idleTimer.current=setTimeout(()=>setAuto(true),5000);
  };
  if(supported===null)return <div className="viewer-loading">3D 검토 공간을 준비하고 있습니다…</div>;
  if(!supported)return <ViewerFallback/>;
  return <ViewerBoundary><div className="viewer-wrap">
    <Canvas camera={{position:[9,7,10],fov:38}} dpr={[1,1.5]}>
      <color attach="background" args={["#071321"]}/>
      <ambientLight intensity={1.5}/><directionalLight position={[5,9,5]} intensity={2.2}/>
      <Suspense fallback={<Html center><div className="canvas-loading">모델 로딩 중…</div></Html>}><GarageModel selected={selected} autoRotate={auto}/></Suspense>
      <OrbitControls enableDamping minDistance={7} maxDistance={20} maxPolarAngle={Math.PI/2.05} onStart={pauseForUser}/>
    </Canvas>
    <div className="viewer-controls"><button onClick={()=>setAuto(v=>!v)}>{auto?<Pause size={14}/>:<Play size={14}/>} {auto?"자동 회전 끄기":"자동 회전 켜기"}</button><button onClick={()=>{setAuto(false);setTimeout(()=>setAuto(true),50)}}><RotateCcw size={14}/> 시점 재생</button></div>
  </div></ViewerBoundary>;
}
