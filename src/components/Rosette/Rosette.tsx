/** A wax-print medallion, after the fabric on the team's chef jackets. */
const Rosette = ({ size = 40, colors = ['#C4213A', '#F9B21A', '#0C6B6B', '#FFFFFF'], className, children }: {
  size?: number | string; colors?: string[]; className?: string; children?: string;
}) => {
  const [outer, petal, ring, core] = colors;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      <circle r="49" fill={outer} />
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="0" cy="-33" rx="6.5" ry="13" fill={petal} transform={`rotate(${i * 30})`} />
      ))}
      <circle r="24" fill={ring} />
      <circle r="17" fill={core} />
      {children && (
        <text textAnchor="middle" dominantBaseline="central" fontSize="24" fontWeight="800" fill="#15161A" style={{ fontFamily: 'var(--font-heading)' }}>{children}</text>
      )}
    </svg>
  );
};

export default Rosette;
