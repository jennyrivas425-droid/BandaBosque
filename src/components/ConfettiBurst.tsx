const PIECES = [
  { left: '8%', color: '#E05344', delay: '0ms', size: 12, rotate: '15deg' },
  { left: '16%', color: '#F6C445', delay: '90ms', size: 10, rotate: '-25deg' },
  { left: '24%', color: '#2D9361', delay: '40ms', size: 14, rotate: '45deg' },
  { left: '32%', color: '#2C7FC0', delay: '140ms', size: 11, rotate: '-10deg' },
  { left: '40%', color: '#D14F8A', delay: '60ms', size: 13, rotate: '30deg' },
  { left: '48%', color: '#EB9B1A', delay: '110ms', size: 10, rotate: '-40deg' },
  { left: '56%', color: '#7C52A8', delay: '30ms', size: 12, rotate: '20deg' },
  { left: '64%', color: '#E05344', delay: '130ms', size: 11, rotate: '-30deg' },
  { left: '72%', color: '#2D9361', delay: '70ms', size: 14, rotate: '10deg' },
  { left: '80%', color: '#F6C445', delay: '150ms', size: 12, rotate: '35deg' },
  { left: '88%', color: '#2C7FC0', delay: '50ms', size: 10, rotate: '-20deg' },
  { left: '94%', color: '#D14F8A', delay: '100ms', size: 13, rotate: '25deg' },
];

export function ConfettiBurst({ burstKey }: { burstKey: number }) {
  if (burstKey <= 0) return null;

  return (
    <div
      key={burstKey}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {PIECES.map((piece, idx) => (
        <span
          key={idx}
          className="animate-confetti absolute -top-4 rounded-sm"
          style={{
            left: piece.left,
            width: piece.size,
            height: piece.size * 0.7,
            backgroundColor: piece.color,
            animationDelay: piece.delay,
            transform: `rotate(${piece.rotate})`,
          }}
        />
      ))}
    </div>
  );
}
