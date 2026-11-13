/** Diffuse environmental light, used only while panoramic artwork is unavailable. */
export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="atmosphere-depth" />
      <div className="atmosphere-light" />
      <div className="atmosphere-floor" />
    </div>
  );
}
