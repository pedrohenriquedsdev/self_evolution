import { levelClass, LEVEL_LABELS } from "./levels";

export function LevelLegend() {
  return (
    <ul className="flex flex-wrap gap-3 text-xs text-muted-foreground">
      {LEVEL_LABELS.map((label, level) => (
        <li key={label} className="flex items-center gap-1">
          <span className={`size-3 rounded-[3px] ${levelClass(level as 0 | 1 | 2 | 3)}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}
