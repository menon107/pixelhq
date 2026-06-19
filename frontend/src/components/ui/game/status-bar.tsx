interface StatusBarProps {
  color?: string;
  label?: string;
  /** 0–100 */
  value?: number;
  showLabel?: boolean;
}

export function StatusBar({ color = '#22c896', label, value = 100, showLabel = true }: StatusBarProps) {
  return (
    <div className="w-full">
      {showLabel && label && (
        <div className="flex justify-between items-center mb-0.5">
          <span className="text-[9px] text-sos-text-dim truncate max-w-[80%]">{label}</span>
        </div>
      )}
      <div className="status-bar-track">
        <div
          className="status-bar-fill"
          style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
