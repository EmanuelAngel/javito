<script lang="ts">
	import type { DiaDelHistorial } from '$lib/api/historial';
	import type { FrecuenciaDeHabito } from '$lib/api/habitos';
	import { ESTADOS_DE_LA_CUADRICULA, semanasDelHistorial } from '$lib/cuadricula';

	// El mapa de calor del detalle (HU-HIS-02, S6/S8), como el de GitHub: una columna por semana y un
	// renglón por día, de lunes a domingo. No sabe pedir ni elegir el período: recibe los días ya
	// decididos por el servidor y los pinta. Un hábito semanal suma, debajo de cada columna, si la
	// semana alcanzó su cuota, porque su unidad es la semana y no el día.
	let { dias, frecuencia }: { dias: DiaDelHistorial[]; frecuencia: FrecuenciaDeHabito } = $props();

	const cuota = $derived(frecuencia.tipo === 'semanal' ? (frecuencia.veces ?? 1) : null);
	const semanas = $derived(semanasDelHistorial(dias, cuota));

	// Menos días, celdas más grandes: el mes se lee de cerca y el año entra sin desplazarse.
	const [lado, espacio] = $derived(
		dias.length <= 30 ? [22, 4] : dias.length <= 60 ? [18, 4] : [11, 3]
	);

	// El último día de la ventana es hoy: se marca para ubicarse de un vistazo.
	const hoy = $derived(dias.at(-1)?.fecha);

	// El tooltip sigue al cursor y lee el texto de la celda de abajo (`data-tooltip`). Un solo par de
	// oyentes sobre el grupo, en vez de uno por celda: el año son más de 350.
	let tooltip = $state<{ texto: string; x: number; y: number } | null>(null);

	function conTooltip(grupo: HTMLElement) {
		function mover(evento: PointerEvent) {
			const objetivo = (evento.target as Element).closest<HTMLElement>('[data-tooltip]');

			tooltip = objetivo
				? {
						texto: objetivo.dataset.tooltip ?? '',
						// Cerca del borde derecho se abre hacia la izquierda para no salirse de la ventana.
						x: evento.clientX > window.innerWidth - 220 ? evento.clientX - 12 : evento.clientX + 12,
						y: evento.clientY + 16
					}
				: null;
		}

		const salir = () => (tooltip = null);

		grupo.addEventListener('pointermove', mover);
		grupo.addEventListener('pointerleave', salir);

		return () => {
			grupo.removeEventListener('pointermove', mover);
			grupo.removeEventListener('pointerleave', salir);
		};
	}

	const DIAS_ROTULADOS = ['lun', '', 'mié', '', 'vie', '', ''];

	// Lo reciente es lo que importa: si hay que desplazarse, se arranca en el último día. Leer `dias`
	// dentro del attachment lo vuelve a correr al cambiar de período.
	function alFinal(elemento: HTMLElement) {
		void dias;
		elemento.scrollLeft = elemento.scrollWidth;
	}
</script>

<div class="flex flex-col gap-3" style="--lado: {lado}px; --espacio: {espacio}px;">
	<div {@attach alFinal} class="overflow-x-auto py-1">
		<div class="flex w-max gap-[6px]">
			<!-- Los rótulos de los días, fijos al desplazarse. Ocultos al lector: cada celda ya dice su fecha. -->
			<div
				class="sticky left-0 z-10 flex flex-col gap-(--espacio) bg-card pt-[calc(1.125rem+var(--espacio))] text-[0.7rem] text-muted-foreground"
				aria-hidden="true"
			>
				{#each DIAS_ROTULADOS as rotulo, i (i)}
					<span class="flex h-(--lado) w-7 items-center leading-none">{rotulo}</span>
				{/each}
			</div>

			<div
				{@attach conTooltip}
				class="flex gap-(--espacio)"
				role="group"
				aria-label="Los días del período, una columna por semana"
			>
				{#each semanas as semana (semana.clave)}
					<div class="flex w-(--lado) flex-col gap-(--espacio)">
						<span
							class="h-[1.125rem] overflow-visible text-xs whitespace-nowrap text-muted-foreground"
						>
							{semana.mes ?? ''}
						</span>

						<!--
							Cumplido se distingue por el relleno; vacío, por el borde; neutro, por el gris liso.
							El color acompaña, nunca decide: cada celda dice su estado en la etiqueta y la
							leyenda lo escribe con palabras (S8). Nada en rojo.
						-->
						{#each semana.celdas as celda, i (i)}
							{#if celda}
								<span
									class="size-(--lado) rounded-[3px] border motion-safe:transition-transform motion-safe:hover:scale-125 {celda.fecha ===
									hoy
										? 'outline-2 outline-offset-1 outline-foreground'
										: ''} {celda.estado === 'cumplido'
										? 'border-primary bg-primary'
										: celda.estado === 'vacio'
											? 'border-border'
											: 'border-muted bg-muted'}"
									role="img"
									aria-label={celda.etiqueta}
									data-tooltip={celda.etiqueta}
								></span>
							{:else}
								<span class="size-(--lado)" aria-hidden="true"></span>
							{/if}
						{/each}

						{#if semana.conCuota !== null}
							<span
								class="mt-0.5 h-1.5 rounded-full motion-safe:transition-transform motion-safe:hover:scale-y-150 {semana.conCuota
									? 'bg-accent-pine'
									: 'bg-muted'}"
								data-tooltip="{semana.marcas} de {cuota} en la semana"
								role="img"
								aria-label={semana.conCuota
									? `Semana del ${semana.clave}: cuota cumplida, ${semana.marcas} de ${cuota}`
									: `Semana del ${semana.clave}: cuota sin cumplir, ${semana.marcas} de ${cuota}`}
							></span>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</div>

	{#if tooltip}
		<div
			class="pointer-events-none fixed z-50 -translate-y-0 rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-md {tooltip.x <
			window.innerWidth - 220
				? ''
				: '-translate-x-full'}"
			style="left: {tooltip.x}px; top: {tooltip.y}px;"
			aria-hidden="true"
		>
			{tooltip.texto}
		</div>
	{/if}

	<ul class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
		{#each ESTADOS_DE_LA_CUADRICULA.filter((e) => cuota === null || e.estado !== 'vacio') as estado (estado.estado)}
			<li class="flex items-center gap-1.5">
				<span
					class="size-3 rounded-[3px] border {estado.estado === 'cumplido'
						? 'border-primary bg-primary'
						: estado.estado === 'vacio'
							? 'border-border'
							: 'border-muted bg-muted'}"
					aria-hidden="true"
				></span>
				{estado.palabra}
			</li>
		{/each}
		{#if cuota !== null}
			<li class="flex items-center gap-1.5">
				<span class="h-1.5 w-4 rounded-full bg-accent-pine" aria-hidden="true"></span>
				semana con la cuota ({cuota})
			</li>
		{/if}
	</ul>
</div>
