'use client'

import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, Mesh } from 'three'

function Person({ role }: { role: 'explorer'|'organizer' }) {
  const root = useRef<Group>(null)
  const arm = useRef<Mesh>(null)
  const head = useRef<Group>(null)
  const elapsed = useRef(0)
  const explorer = role === 'explorer'
  useFrame((_, delta) => {
    elapsed.current += delta
    const t = elapsed.current
    if (root.current) root.current.position.y = Math.sin(t * 1.7) * .055
    if (head.current) head.current.rotation.y = Math.sin(t * .65) * .12
    if (arm.current) arm.current.rotation.z = (explorer ? -.45 : .45) + Math.sin(t * 1.8) * .11
  })
  return <group ref={root} position={[0,-.15,0]}>
    <mesh position={[0,-.52,0]} castShadow><capsuleGeometry args={[.36,.55,5,12]} /><meshStandardMaterial color={explorer ? '#f36d4f' : '#6f5ce7'} roughness={.42} /></mesh>
    <group ref={head} position={[0,.35,0]}><mesh castShadow><sphereGeometry args={[.42,28,24]} /><meshStandardMaterial color="#9b5d3c" roughness={.55} /></mesh><mesh position={[.145,.015,.405]}><sphereGeometry args={[.04,12,12]} /><meshStandardMaterial color="#211b19" /></mesh><mesh position={[-.145,.015,.405]}><sphereGeometry args={[.04,12,12]} /><meshStandardMaterial color="#211b19" /></mesh><mesh position={[0,-.12,.401]}><torusGeometry args={[.085,.012,8,20,Math.PI]} /><meshStandardMaterial color="#613621" /></mesh><mesh position={[0,.34,0]} scale={[1.05,.28,1.05]}><sphereGeometry args={[.39,20,14]} /><meshStandardMaterial color={explorer ? '#241f1d' : '#3b2c55'} /></mesh></group>
    <mesh position={[-.38,-.42,0]} rotation={[0,0,.45]} castShadow><capsuleGeometry args={[.105,.48,4,10]} /><meshStandardMaterial color="#9b5d3c" roughness={.55} /></mesh><mesh ref={arm} position={[.38,-.38,0]} rotation={[0,0,explorer ? -.45 : .45]} castShadow><capsuleGeometry args={[.105,.48,4,10]} /><meshStandardMaterial color="#9b5d3c" roughness={.55} /></mesh>
    <mesh position={[-.22,-1.03,.03]} castShadow><capsuleGeometry args={[.14,.53,4,10]} /><meshStandardMaterial color="#252b35" roughness={.6} /></mesh><mesh position={[.22,-1.03,.03]} castShadow><capsuleGeometry args={[.14,.53,4,10]} /><meshStandardMaterial color="#252b35" roughness={.6} /></mesh>
    <mesh position={[0,-.6,.38]}><boxGeometry args={[.35,.26,.045]} /><meshStandardMaterial color="#f5c457" roughness={.35} /></mesh>
  </group>
}

export function CharacterSceneInner({ role }: { role: 'explorer'|'organizer' }) {
  return <Canvas dpr={[1,1.5]} camera={{ position:[0,0,4], fov:38 }} gl={{ antialias:false, powerPreference:'low-power', alpha:true }}><ambientLight intensity={2.0} /><directionalLight position={[3,4,5]} intensity={2.8} castShadow={false} /><Person role={role} /></Canvas>
}
