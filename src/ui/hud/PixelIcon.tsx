/** Renders an icon from a pixel grid: '#' is filled, anything else is empty. */
export function PixelIcon({ grid, size = 24 }: { grid: readonly string[]; size?: number }) {
  const width = grid[0]?.length ?? 0
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${width} ${grid.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {grid.flatMap((row, y) =>
        [...row].map((cell, x) => (cell === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : null)),
      )}
    </svg>
  )
}

export const ICONS = {
  work: ['........', '.######.', '.#....#.', '.#....#.', '.######.', '........', '########', '.######.'],
  study: ['........', '###..###', '#..##..#', '#..##..#', '#..##..#', '#..##..#', '###..###', '...##...'],
  eat: ['....#...', '...#....', '.##.##..', '#######.', '#######.', '#######.', '.#####..', '..#.#...'],
  sleep: ['..####..', '.##.....', '##......', '##......', '##......', '##......', '.##.....', '..####..'],
  family: ['...##...', '..####..', '.######.', '########', '.#....#.', '.#.##.#.', '.#.##.#.', '.######.'],
  shop: ['..####..', '.#....#.', '#..##..#', '#.#.....', '#..##..#', '#....#.#', '.#.##.#.', '..####..'],
  cv: ['.######.', '.#....#.', '.#.##.#.', '.#....#.', '.#.##.#.', '.#....#.', '.#.##.#.', '.######.'],
} as const
