<script lang="ts">
	import ArchiveIcon from '@lucide/svelte/icons/archive';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import XIcon from '@lucide/svelte/icons/x';
	import type { TipoDeHabito } from '$lib/api/habitos';
	import type { DiaDelHistorial } from '$lib/api/historial';
	import { Alert, AlertDescription } from '$lib/components/ui/alert/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { diaLargo } from '$lib/fechas';

	// Editor contextual debajo de la cuadrícula de `/historial/[id]` (HU-REG-03, S6/S8).
	// No llama a la API: muestra el día elegido, ajusta el contador localmente y delega guardar/quitar.
	let {
		activo,
		tipo,
		metaValor,
		unidad,
		celda,
		guardando = false,
		error = '',
		onGuardar,
		onQuitar,
		onCerrar
	}: {
		activo: boolean;
		tipo: TipoDeHabito;
		metaValor: number;
		unidad: string | null;
		celda: DiaDelHistorial | null;
		guardando?: boolean;
		error?: string;
		onGuardar: (fecha: string, valor: number) => void;
		onQuitar: (fecha: string) => void;
		onCerrar: () => void;
	} = $props();

	// Resincroniza el borrador local como texto (Input de shadcn enlaza value como string).
	let valorTexto = $state('0');

	$effect(() => {
		void celda?.fecha;
		valorTexto = String(celda?.valor ?? 0);
	});

	const metaEfectiva = $derived(celda?.metaObjetivo ?? metaValor);
	const sufijoUnidad = $derived(unidad ? ` ${unidad}` : '');
	const tieneRegistro = $derived(celda !== null && celda.valor !== null);

	function leerValor(): number {
		const texto = String(valorTexto ?? '').trim();

		if (texto === '') return 0;

		const numero = Number(texto);

		return Number.isFinite(numero) ? Math.max(0, Math.floor(numero)) : 0;
	}

	function ajustar(delta: number): void {
		valorTexto = String(Math.max(0, leerValor() + delta));
	}

	function guardarContador(): void {
		if (!celda) return;

		const limpio = leerValor();

		valorTexto = String(limpio);
		onGuardar(celda.fecha, limpio);
	}
</script>

{#if !activo}
	<p class="flex items-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
		<ArchiveIcon class="size-4 shrink-0" aria-hidden="true" />
		<span>Este hábito está archivado. La cuadrícula es de solo lectura.</span>
	</p>
{:else if !celda}
	<p class="border-t border-border pt-4 text-sm text-muted-foreground">
		Tocá un día de los últimos 7 para corregirlo
	</p>
{:else}
	<section
		class="flex flex-col gap-3 rounded-lg border border-border bg-background/60 p-4"
		aria-label="Corregir día seleccionado"
	>
		<div class="flex items-start justify-between gap-2">
			<div class="flex flex-col gap-0.5">
				<h2 class="text-sm font-medium capitalize">{diaLargo(celda.fecha)}</h2>
				{#if tipo === 'contador'}
					<p class="text-xs text-muted-foreground">
						Meta del día: {metaEfectiva}{sufijoUnidad}
					</p>
				{:else}
					<p class="text-xs text-muted-foreground">
						{tieneRegistro ? 'Registrado como cumplido' : 'Sin registro'}
					</p>
				{/if}
			</div>

			<Button
				type="button"
				variant="ghost"
				size="icon-sm"
				aria-label="Cerrar editor"
				onclick={onCerrar}
			>
				<XIcon class="size-4" aria-hidden="true" />
			</Button>
		</div>

		{#if tipo === 'contador'}
			<div class="flex flex-wrap items-center gap-2">
				<div class="flex items-center gap-1.5">
					<Button
						type="button"
						variant="outline"
						size="icon-sm"
						aria-label="Restar"
						disabled={guardando || leerValor() <= 0}
						onclick={() => ajustar(-1)}
					>
						<MinusIcon class="size-4" aria-hidden="true" />
					</Button>

					<Input
						type="number"
						min="0"
						step="1"
						aria-label="Valor del día"
						class="w-20 text-center tabular-nums"
						disabled={guardando}
						value={valorTexto}
						oninput={(e) => {
							valorTexto = e.currentTarget.value;
						}}
					/>

					<Button
						type="button"
						variant="outline"
						size="icon-sm"
						aria-label="Sumar"
						disabled={guardando}
						onclick={() => ajustar(1)}
					>
						<PlusIcon class="size-4" aria-hidden="true" />
					</Button>
				</div>

				<Button type="button" size="sm" disabled={guardando} onclick={guardarContador}>
					Guardar
				</Button>

				{#if tieneRegistro}
					<Button
						type="button"
						variant="destructive"
						size="sm"
						disabled={guardando}
						onclick={() => onQuitar(celda.fecha)}
					>
						Quitar registro
					</Button>
				{/if}
			</div>
		{:else}
			<div class="flex flex-wrap items-center gap-2">
				{#if tieneRegistro}
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={guardando}
						onclick={() => onQuitar(celda.fecha)}
					>
						Desmarcar
					</Button>
				{:else}
					<Button
						type="button"
						size="sm"
						disabled={guardando}
						onclick={() => onGuardar(celda.fecha, 1)}
					>
						Marcar como cumplido
					</Button>
				{/if}
			</div>
		{/if}

		{#if error}
			<Alert variant="destructive" role="alert">
				<AlertDescription>{error}</AlertDescription>
			</Alert>
		{/if}
	</section>
{/if}
