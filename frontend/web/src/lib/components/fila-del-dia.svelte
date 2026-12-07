<script lang="ts">
	import { resolve } from '$app/paths';
	import CheckIcon from '@lucide/svelte/icons/check';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import type { HabitoDelDia } from '$lib/api/dias';
	import ChipDeCategoria from '$lib/components/chip-de-categoria.svelte';
	import CuotaSemanal from '$lib/components/cuota-semanal.svelte';
	import SemanaDelHabito from '$lib/components/semana-del-habito.svelte';
	import { Button } from '$lib/components/ui/button/index.js';

	let {
		habito,
		fecha,
		alternar,
		subir,
		bajar
	}: {
		habito: HabitoDelDia;
		fecha: string;
		alternar: (habito: HabitoDelDia) => void;
		subir: (habito: HabitoDelDia) => void;
		bajar: (habito: HabitoDelDia) => void;
	} = $props();

	// Un contador se maneja con + y −; un sí/no y una abstinencia, con un solo toque.
	const esContador = $derived(habito.tipo === 'contador');
	const esAbstinencia = $derived(habito.tipo === 'abstinencia');
	const hecho = $derived(habito.registro?.completado ?? false);
	const valor = $derived(habito.registro?.valor ?? 0);
	const meta = $derived(habito.meta ?? 1);

	// Un sí/no se marca «Hecho»; una abstinencia, «Hoy me mantuve»: se tilda igual, con otra semántica.
	const etiqueta = $derived(esAbstinencia ? 'Hoy me mantuve' : 'Hecho');

	// La confirmación de marcado se arma sólo con el toque que completa: un hábito que ya venía
	// hecho monta quieto, porque el pasado no se celebra de nuevo en cada render. Desmarcar la
	// desarma: la salida es inmediata, sin animación de retirada.
	let marcadoAhora = $state(false);
</script>

<!--
	La tarjeta es una fila compacta: título y meta a la izquierda, la acción a la derecha, y la semana
	como franja debajo. Igual en el celular que en la computadora: un solo diseño, sin apilar la acción
	a todo el ancho, que era lo que alargaba la pantalla a doce filas de scroll.
-->
<li class="flex flex-col gap-2.5 rounded-xl border border-border bg-card px-4 py-3">
	<div class="flex items-center justify-between gap-3">
		<div class="flex min-w-0 flex-col gap-1.5">
			<!-- El título lleva al detalle histórico (HU-HIS-02): las zonas informativas de la fila
				— nombre y semana — son el camino, sin un ícono que compita con el círculo de marcar.
				Sin `truncate`: los títulos del seed son largos y a 390px tienen que envolver, no cortarse. -->
			<a
				href={resolve('/(app)/historial/[id]', { id: String(habito.id) })}
				aria-label="Historial de {habito.titulo}"
				class="leading-snug font-medium text-pretty underline-offset-4 hover:underline"
			>
				{habito.titulo}
			</a>
			<!-- Los hábitos diarios (11 de 14) sólo llevan la categoría: «todos los días» es lo esperable. -->
			<div
				class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-foreground/85 dark:text-muted-foreground"
			>
				<ChipDeCategoria nombre={habito.categoria} />
				{#if habito.frecuencia.tipo === 'semanal'}
					<CuotaSemanal semana={habito.semana} />
				{/if}
				{#if esAbstinencia}
					<!-- El toggle es sólo un ícono: la semántica distinta de la abstinencia se lee acá. -->
					<span class="text-xs">{etiqueta}</span>
				{/if}
			</div>
		</div>

		<!--
			Objetivos táctiles: con el dedo (`pointer: coarse`) todo control de la fila mide 44px, porque
			el registro se hace de pie y con una mano. Con mouse o trackpad vuelve a 36px, el mismo que
			los − y + del contador.
		-->
		{#if !esContador}
			<!--
				Pendiente = círculo hueco; hecho = círculo teñido con la tilde. La forma (hueco contra
				relleno con ícono) lleva el estado, no sólo el color. Al ser sólo un ícono, el nombre
				accesible lo da `aria-label` (S3). Completado no es una acción a repetir: tinte suave en
				vez del relleno primario, que a doce filas llenas se come la pantalla.
			-->
			<Button
				type="button"
				variant={hecho ? 'secondary' : 'outline'}
				size="icon-lg"
				aria-pressed={hecho}
				aria-label="{etiqueta}: {habito.titulo}"
				class={[
					// El borde de `outline` (`border-border`) casi no se ve sobre la tarjeta: el círculo vacío
					// es la acción principal y tiene que leerse como control (contraste no textual, 3:1). El `dark:` repite el color porque `outline` trae su propio
					// `dark:border-input`, que de otro modo gana en el tema oscuro.
					'size-11 rounded-full border-2 pointer-fine:size-9',
					hecho
						? 'border-primary bg-primary/15 text-foreground hover:bg-primary/20'
						: 'border-muted-foreground dark:border-muted-foreground',
					marcadoAhora ? 'marca-reciente' : ''
				]}
				onclick={() => {
					marcadoAhora = !hecho;
					alternar(habito);
				}}
			>
				{#if hecho}
					<CheckIcon aria-hidden="true" />
				{/if}
			</Button>
		{/if}
	</div>

	{#if esContador}
		<!--
			Tres controles de 44px más el valor no entran junto a un título largo a 390px sin
			cortarlo: van debajo de la meta, alineados a la derecha como el toggle.
		-->
		<div class="flex items-center justify-end gap-2">
			<Button
				type="button"
				variant="outline"
				size="icon-lg"
				class="size-11 pointer-fine:size-9"
				aria-label="Restar {habito.unidad ?? 'uno'} a {habito.titulo}"
				disabled={valor <= 0}
				onclick={() => bajar(habito)}
			>
				<MinusIcon />
			</Button>

			<!-- Al llegar a la meta el valor pasa a primary con una transición: una transición CSS
				sólo corre en cambios, nunca en el montaje, así que no necesita el flag del toggle. -->
			<span
				class="min-w-20 text-center text-sm tabular-nums transition-colors duration-200 {hecho
					? 'text-primary'
					: 'text-foreground/85 dark:text-muted-foreground'}"
			>
				{valor} / {meta}
				{#if habito.unidad}<span class="text-xs"> {habito.unidad}</span>{/if}
			</span>

			<Button
				type="button"
				variant="outline"
				size="icon-lg"
				class="size-11 pointer-fine:size-9"
				aria-label="Sumar {habito.unidad ?? 'uno'} a {habito.titulo}"
				onclick={() => subir(habito)}
			>
				<PlusIcon />
			</Button>
		</div>
	{/if}

	<!-- La semana de la tarjeta (HU-REG-04) es también el atajo al historial: los días son lo
		que el detalle histórico agranda. El envoltorio no la cambia: los pips siguen llevando su
		estado sin depender del color, y el toque de marcar queda en el control propio. -->
	<a
		href={resolve('/(app)/historial/[id]', { id: String(habito.id) })}
		aria-label="Ver historial de {habito.titulo}"
		class="rounded-lg"
	>
		<SemanaDelHabito semana={habito.semana} hoy={fecha} />
	</a>
</li>

<style>
	/*
		Un solo momento autoral: el círculo se asienta y la tilde se dibuja. Sin racha ni fiesta —
		Javito confirma con certeza, no celebra. Va en :global porque la clase vive en el elemento
		del Button vendorizado, fuera del alcance del CSS escopado de este componente; los nombres
		llevan prefijo javito- para no chocar con nada más.
	*/
	:global(.marca-reciente) {
		animation: javito-asentar-marca 220ms cubic-bezier(0.16, 1, 0.3, 1);
	}

	/* El trazo de la tilde de Lucide mide ~22.6; 24 lo cubre entero. `backwards` mantiene el
	   trazo oculto durante el retardo, y al terminar el offset 0 deja la tilde completa. */
	:global(.marca-reciente svg path) {
		stroke-dasharray: 24;
		animation: javito-dibujar-tilde 260ms cubic-bezier(0.16, 1, 0.3, 1) 40ms backwards;
	}

	@keyframes javito-asentar-marca {
		from {
			transform: scale(0.9);
		}
		to {
			transform: scale(1);
		}
	}

	@keyframes javito-dibujar-tilde {
		from {
			stroke-dashoffset: 24;
		}
		to {
			stroke-dashoffset: 0;
		}
	}

	/* Sin movimiento el estado se sigue leyendo: el tinte, el borde y la tilde quedan igual. */
	@media (prefers-reduced-motion: reduce) {
		:global(.marca-reciente),
		:global(.marca-reciente svg path) {
			animation: none;
		}
	}
</style>
