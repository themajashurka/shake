export class Shake {
	steps: { temperature: number; deltaEnergy: number }[];
	edges: Edge[] = [];

	constructor(
		public temperature: number,
		public name: string
	) {
		this.steps = [{ temperature, deltaEnergy: 0 }];
	}
}

export class Edge {
	deltaEnergy: number = 0;

	constructor(
		public shakeTo: Shake,
		public resistance: number
	) {}
}

export class Glass {
	constructor(
		public shakes: Shake[],
		public stepSize: number,
		public edges: Record<string, boolean>,
		public edgeResistances: Record<string, number>
	) {
		const parsedEdges = (
			Object.entries(edges)
				.map((er) => [
					[er[0], er[1]],
					[`${er[0].split('-')[1]}-${er[0].split('-')[0]}`, er[1]]
				])
				.flat() as [string, boolean][]
		).reduce(
			(a, b) => ({
				...a,
				[b[0].split('-')[0]]: { ...a[b[0].split('-')[0]], [b[0].split('-')[1]]: b[1] }
			}),
			{} as Record<string, Record<string, boolean>>
		);
		const parsedEdgeResistances = (
			Object.entries(edgeResistances)
				.map((er) => [
					[er[0], er[1]],
					[`${er[0].split('-')[1]}-${er[0].split('-')[0]}`, er[1]]
				])
				.flat() as [string, number][]
		).reduce(
			(a, b) => ({
				...a,
				[b[0].split('-')[0]]: { ...a[b[0].split('-')[0]], [b[0].split('-')[1]]: b[1] }
			}),
			{} as Record<string, Record<string, number>>
		);

		this.shakes = shakes;
		for (const shake of shakes) {
			shake.edges = shakes
				.filter(
					(s) =>
						(parsedEdges[shake.name] ? parsedEdges[shake.name][s.name] : false) ||
						(parsedEdges[s.name] ? parsedEdges[s.name][shake.name] : false)
				)
				.map((s) => {
					return new Edge(
						s,
						(parsedEdgeResistances[shake.name] ? parsedEdgeResistances[shake.name][s.name] : 1) ||
							(parsedEdgeResistances[s.name] ? parsedEdgeResistances[s.name][shake.name] : 1)
					);
				});
		}
	}

	equalize = () => {
		const nextSteps: Shake['steps'] = [];

		for (const shake of this.shakes) {
			const lastStep = shake.steps.at(-1)!;

			shake.edges.forEach(
				(e) =>
					(e.deltaEnergy +=
						(e.shakeTo.steps.at(-1)!.temperature - lastStep.temperature) /
						this.stepSize /
						e.resistance)
			);

			const currentDeltaEnergy = shake.edges.reduce((a, b) => {
				return (
					a +
					(b.shakeTo.steps.at(-1)!.temperature - lastStep.temperature) /
						this.stepSize /
						b.resistance
				);
			}, 0);

			nextSteps.push({
				temperature: lastStep.temperature + currentDeltaEnergy,
				deltaEnergy: lastStep.deltaEnergy + currentDeltaEnergy
			});
		}
		this.shakes.forEach((s, i) => {
			s.steps.push(nextSteps[i]);
		});
	};
}
