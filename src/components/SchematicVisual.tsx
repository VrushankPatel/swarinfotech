import { UI_CONFIG } from '@/config/uiConfig';

export function SchematicVisual() {
  const { title, status, nodes } = UI_CONFIG.schematic;

  return (
    <div className="schematic">
      <div className="schematic-header">
        <span>{title}</span>
        <span>{status}</span>
      </div>
      <div className="schematic-body">
        <svg className="path-svg" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
          <path className="path-line" d="M 104 52 L 104 152" />
          <path className="path-line active" d="M 104 152 L 104 252" />
          <path className="path-line active" d="M 104 252 L 200 344" />

          <path className="path-line active" d="M 296 52 L 296 152" />
          <path className="path-line active" d="M 296 152 L 296 252" />
          <path className="path-line active" d="M 296 252 L 200 344" />

          <path className="path-line" d="M 104 52 L 296 52" />
          <path className="path-line" d="M 104 152 L 296 152" />
          <path className="path-line" d="M 104 252 L 296 252" />
        </svg>

        {nodes.map((node) => (
          <div
            key={node.id}
            className={`node node--${node.position}${node.active ? ' active' : ''}`}
          >
            <div className="node-dot" />
            <span>{node.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
