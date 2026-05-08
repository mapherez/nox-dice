export function LightingRig() {
  return (
    <>
      <ambientLight color="#4b3b50" intensity={0.42} />
      <directionalLight
        castShadow
        color="#ffd6a0"
        intensity={1.3}
        position={[3.4, 5.8, 4.6]}
        shadow-mapSize-height={1024}
        shadow-mapSize-width={1024}
      />
      <pointLight color="#5ad7ff" intensity={3.5} position={[-3.2, 2.3, -1.6]} />
      <pointLight color="#9f2b3f" intensity={2.8} position={[3.2, 1.7, 1.8]} />
    </>
  );
}
