<script lang="ts">
	import type { Semana } from '$lib/api/dias';

	let { semana }: { semana: Pick<Semana, 'cumplidos' | 'objetivo'> } = $props();

	// La cuota es un piso, no un tope: pasarse (4 de 3) sigue siendo cuota cumplida y no se recorta,
	// ni agrega pips: siempre hay exactamente `objetivo`.
	const cumplida = $derived(semana.cumplidos >= semana.objetivo);
	const llenos = $derived(Math.min(semana.cumplidos, semana.objetivo));
	const pips = $derived(Array.from({ length: semana.objetivo }, (_, indice) => indice < llenos));

	const etiqueta = $derived(
		`${semana.cumplidos} de ${semana.objetivo} esta semana${cumplida ? ', cuota cumplida' : ''}`
	);
</script>

<!--
	Un solo grupo con una sola etiqueta: el lector de pantalla dice «1 de 3 esta semana», no tres
	pips sueltos. `role="img"` porque un `span` genérico no expone su etiqueta a todos los lectores
	(HU #75). Cumplido se distingue por la forma —pip lleno contra pip hueco—, no sólo por el color,
	y la cuota sin cumplir queda en neutro: nunca en rojo.
-->
<span
	data-slot="cuota-semanal"
	role="img"
	aria-label={etiqueta}
	class="inline-flex items-center gap-1.5 {cumplida ? 'text-foreground' : ''}"
>
	<span>{semana.objetivo} por semana</span>
	<span class="inline-flex items-center gap-1" aria-hidden="true">
		{#each pips as lleno, indice (indice)}
			<span
				data-slot="cuota-pip"
				data-llena={lleno}
				class="size-2.5 rounded-full border {lleno
					? 'border-primary bg-primary'
					: 'border-muted-foreground bg-transparent'}"
			></span>
		{/each}
	</span>
</span>
