interface SceneWipeProps {
  label?: string;
}

export function SceneWipe({ label = "Turning page..." }: SceneWipeProps) {
  return (
    <div className="sb-scene-wipe" aria-hidden="true">
      <div className="sb-scene-wipe__badge">{label}</div>
    </div>
  );
}
