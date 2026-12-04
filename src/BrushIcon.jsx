function BrushIcon({ color, size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <g transform="rotate(30 20 20)">
        {/* handle */}
        <rect
          x="17"
          y="1"
          width="6"
          height="17"
          rx="2"
          fill="#8d5524"
          stroke="#222"
          strokeWidth="1.5"
        />
        {/* metallic part */}
        <rect
          x="15"
          y="17"
          width="10"
          height="6"
          fill="#b0b0b0"
          stroke="#222"
          strokeWidth="1.5"
        />
        {/* brush */}
        <path
          d="M15 23 Q12 33 20 39 Q28 33 25 23 Z"
          fill={color}
          stroke="#222"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
}

export default BrushIcon;
