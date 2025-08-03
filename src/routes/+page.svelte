<script lang="ts">
	import { Glass, Shake } from '$lib/shake.svelte';

	let shakesCount = $state(3);
	let shakes = $derived(
		Array(shakesCount)
			.fill(0)
			.map((_, i) => i.toString())
	);
	let stepSize = $state(100);
	let stepResolution = $state(1);
	const xScale = $derived(10 / stepResolution);
	let edges: Record<string, boolean> = $state({});
	let edgeResistances: Record<string, number> = $state({});
	let glass = $state(refresh());

	let tickStep = $state(100);

	/* setInterval(() => {
		edgeResistances = Object.fromEntries(
			Object.entries(edgeResistances).map((er) => [er[0], (Math.sin(Date.now()) / 10 + 1) * er[1]])
		);
	}, 100); */

	const ticks = $derived.by(() => {
		const result = [];
		let n = tickStep * Math.ceil(0 / tickStep);
		while (n < window.screen.height) {
			result.push(n);
			n += tickStep;
		}
		return result;
	});

	function refresh() {
		const _glass = new Glass(
			$state
				.snapshot(shakes)
				.map((name, i) => new Shake((200 / (shakesCount - 1)) * i + Math.random() * 10, name)),
			stepSize * stepResolution,
			$state.snapshot(edges),
			$state.snapshot(edgeResistances)
		);

		console.time('eq');
		for (let i = 0; i < window.screen.width / xScale; i++) {
			_glass.equalize();
		}
		console.timeEnd('eq');

		return _glass;
	}

	$effect(() => {
		edges;
		handleRefresh();
	});

	function handleRefresh() {
		glass = refresh();
	}
</script>

<div id="outer">
	<div id="controls">
		<div>
			<div>
				<p>{stepSize}</p>
				<p>{stepResolution}</p>
				<!-- <button onclick={handleRefresh}>reset</button> -->
				<input type="range" name="" id="" min="2" max="100" bind:value={shakesCount} />
				<input type="range" name="" id="" min="0.01" max="2000" step="0.01" bind:value={stepSize} />
				<input
					type="range"
					name=""
					id=""
					min="0.01"
					max="2"
					step="0.01"
					bind:value={stepResolution}
				/>
			</div>
			<div id="tables">
				<table>
					<thead>
						<tr>
							<td></td>
							{#each Array(shakesCount), i}
								<td>{shakes[i]}</td>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each Array(shakesCount), i}
							<tr>
								<td>{shakes[i]}</td>
								{#each Array(shakesCount), j}
									<td>
										{#if shakes[i] !== shakes[j] && i < j}
											<input
												type="checkbox"
												name=""
												id=""
												defaultChecked={true}
												bind:checked={edges[`${shakes[i]}-${shakes[j]}`]}
											/>

											<input
												type="number"
												name=""
												min="1"
												max="10"
												step="0.1"
												id=""
												defaultValue="1"
												bind:value={edgeResistances[`${shakes[i]}-${shakes[j]}`]}
											/>
										{/if}
									</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
				<table>
					<tbody>
						{#each glass.shakes as shake}
							<tr>
								<td>{shake.name} {shake.steps[0].temperature}</td>
							</tr>
						{/each}
					</tbody>
				</table>

				<table>
					<tbody>
						{#each glass.shakes as shake}
							<tr>
								<td>{shake.name} total {shake.steps.at(-1)!.deltaEnergy.toFixed(2)}</td>
							</tr>
						{/each}
					</tbody>
				</table>

				<table>
					<tbody>
						{#each glass.shakes as shake}
							<tr>
								{#each shake.edges as edge}
									<td
										>{shake.name}
										{edge.deltaEnergy > 0 ? 'transfers' : 'gets'}
										{Math.abs(edge.deltaEnergy).toFixed(2)}
										{edge.deltaEnergy > 0 ? 'to' : 'from'}
										{edge.shakeTo.name}</td
									>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</div>

	<svg>
		{#each glass.shakes as shake}
			<polyline
				points={shake.steps
					.map((temperature, i) => [i * xScale, temperature.temperature * 4])
					.join(' ')}
			/>
		{/each}
		{#each ticks as tick}
			<g class="tick" transform="translate(0,{tick})">
				<line x2={window.screen.width} />
				<text x={5}>{tick}</text>
			</g>
		{/each}
	</svg>
</div>

<style>
	:global(body) {
		box-sizing: border-box;
		margin: 0;
		padding: 0;
	}

	#outer {
		width: 100%;
		height: 100vh;
		overflow: hidden;
	}

	svg {
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	line {
		stroke: #aaa;
	}
	polyline {
		fill: none;
		stroke: #ff3e00;
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	#controls {
		opacity: 0.5;
		z-index: 1;
		position: fixed;
		width: fit-content;
		height: 100vh;
		bottom: 0;
		right: 0;
	}
	#controls > div {
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
	#controls > div > div {
		flex: 1;
	}

	table {
		background-color: yellow;
		margin: 1em;
	}
	#tables {
		display: none;
	}

	.tick {
		stroke-dasharray: 2 2;
	}
</style>
