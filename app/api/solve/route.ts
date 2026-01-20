export async function POST() {

  const rooms = [1, 2, 3, 4];

  const doors: Record<string, number[]> = {
    D1: [1, 2],
    D2: [1, 3],
    D3: [2, 4],
    D4: [3, 4],
    D5: [2, 3],
  };

  let bestSolution: string[] | null = null;
  const doorNames = Object.keys(doors);
  const total = 2 ** doorNames.length;

  for (let i = 0; i < total; i++) {
    const selected: string[] = [];
    const covered = new Set<number>();

    doorNames.forEach((d, index) => {
      if (i & (1 << index)) {
        selected.push(d);
        doors[d].forEach(r => covered.add(r));
      }
    });

    if (rooms.every(r => covered.has(r))) {
      if (!bestSolution || selected.length < bestSolution.length) {
        bestSolution = selected;
      }
    }
  }

  return Response.json({
    guards: bestSolution?.length,
    doors: bestSolution
  });
}
