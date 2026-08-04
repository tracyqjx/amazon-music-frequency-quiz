export default function StatusBar() {
  return (
    <div className="status-bar">
      <div className="status-frame">
        <div className="status-time">9:41</div>
        <div className="dynamic-island-space" aria-hidden="true" />
        <div className="status-levels" aria-label="Device status">
          <img className="status-cellular" src="/assets/icons/status-cellular.svg" alt="" />
          <img className="status-wifi" src="/assets/icons/status-wifi.svg" alt="" />
          <img className="status-battery" src="/assets/icons/status-battery.svg" alt="" />
        </div>
      </div>
    </div>
  );
}
