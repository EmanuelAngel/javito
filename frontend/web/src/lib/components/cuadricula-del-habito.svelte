<script lang="ts">
	import type { FrecuenciaDeHabito, TipoDeHabito } from '$lib/api/habitos';
	import type { DiaDelHistorial } from '$lib/api/historial';
	import * as Tooltip from '$lib/components/ui/tooltip';
	import { ESTADOS_DE_LA_CUADRICULA, semanasDelHistorial } from '$lib/cuadricula';

	// El mapa de calor del detalle (HU-HIS-02 y HU-REG-03, S6/S7/S8), como el de GitHub: una columna
	// por semana y un renglón por día, de lunes a domingo. No sabe pedir ni elegir el período: recibe
	// los días ya decididos por el servidor y los pinta. Los días editables dentro de `[hoy - 6, hoy]`
	// son botones interactivos con hover y anillo de selección.
	let {
		dias,
		frecuencia,
		activo = true,
		tipo,
		metaValor,
		unidad = null,
		hoy: hoyProp,
		diaSeleccionado = null,
		onSeleccionarDia
	}: {
		dias: DiaDelHistorial[];
		frecuencia: FrecuenciaDeHabito;
		activo?: boolean;
		tipo?: TipoDeHabito;
		metaValor?: number;
		unidad?: string | null;
		hoy?: string;
		diaSeleccionado?: string | null;
		onSeleccionarDia?: (fecha: string) => void;
	} = $props();

	const cuota = $derived(frecuencia.tipo === 'semanal' ? (frecuencia.veces ?? 1) : null);
	// El último día de la ventana es hoy salvo que el llamador indique otro.
	const hoy = $derived(hoyProp ?? dias.at(-1)?.fecha);
	const semanas = $derived(
		semanasDelHistorial(dias, cuota, { hoy, activo, tipo, metaValor, unidad })
	);

	// Menos días, celdas más grandes: el mes se lee de cerca y el año entra sin desplazarse.
	const [lado, espacio] = $derived(
		dias.length <= 30 ? [22, 4] : dias.length <= 60 ? [18, 4] : [11, 3]
	);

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

			<Tooltip.Provider delayDuration={200}>
				<div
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
								El color acompaña, nunca decide: cada celda es un botón enfocable con su etiqueta y la
								leyenda lo escribe con palabras (S8). Nada en rojo. El tooltip es el de shadcn y
								abre también con teclado, al enfocar la celda.
							-->
							{#each semana.celdas as celda, i (i)}
								{#if celda}
									{@const colorDeEstado =
										celda.estado === 'cumplido'
											? 'border-primary bg-primary'
											: celda.estado === 'vacio'
												? 'border-border'
												: 'border-muted bg-muted'}
									{@const seleccionada = celda.fecha === diaSeleccionado}
									{@const esEditable = celda.editable && onSeleccionarDia !== undefined}
									<Tooltip.Root>
										{#if esEditable}
											<Tooltip.Trigger
												type="button"
												class="size-(--lado) cursor-pointer appearance-none rounded-[3px] border p-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring motion-safe:transition-transform motion-safe:hover:scale-125 {seleccionada
													? 'ring-2 ring-ring ring-offset-1 ring-offset-card'
													: celda.fecha === hoy
														? 'ring-2 ring-foreground'
														: 'hover:ring-2 hover:ring-ring/60'} {colorDeEstado}"
												aria-label={celda.tooltip}
												aria-pressed={seleccionada}
												onclick={() => onSeleccionarDia?.(celda.fecha)}
											></Tooltip.Trigger>
										{:else}
											<Tooltip.Trigger
												class="size-(--lado) appearance-none rounded-[3px] border p-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring {celda.fecha ===
												hoy
													? 'ring-2 ring-foreground'
													: ''} {colorDeEstado}"
												role="img"
												aria-label={celda.tooltip}
											></Tooltip.Trigger>
										{/if}
										<Tooltip.Content sideOffset={6} class="px-2 py-1">
											{celda.tooltip}
										</Tooltip.Content>
									</Tooltip.Root>
								{:else}
									<span class="size-(--lado)" aria-hidden="true"></span>
								{/if}
							{/each}

							{#if semana.conCuota !== null}
								<Tooltip.Root>
									<Tooltip.Trigger
										class="mt-0.5 block h-1.5 w-full appearance-none rounded-full p-0 outline-none focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-transform motion-safe:hover:scale-y-150 {semana.conCuota
											? 'bg-accent-pine'
											: 'bg-muted'}"
										role="img"
										aria-label="Semana del {semana.clave}: {semana.marcas} de {cuota}"
									></Tooltip.Trigger>
									<Tooltip.Content sideOffset={6} class="px-2 py-1">
										{semana.marcas} de {cuota} en la semana
									</Tooltip.Content>
								</Tooltip.Root>
							{/if}
						</div>
					{/each}
				</div>
			</Tooltip.Provider>
		</div>
	</div>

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
