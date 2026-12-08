<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Alert, AlertAction, AlertDescription } from '$lib/components/ui/alert/index.js';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import { Button } from '$lib/components/ui/button/index.js';
	import {
		Empty,
		EmptyDescription,
		EmptyHeader,
		EmptyTitle
	} from '$lib/components/ui/empty/index.js';
	import FilaDelDia from '$lib/components/fila-del-dia.svelte';
	import ResumenDelDia from '$lib/components/resumen-del-dia.svelte';
	import Reloj from '$lib/components/reloj.svelte';
	import RutinaVacia from '$lib/components/rutina-vacia.svelte';
	import SelectorDeRutinas from '$lib/components/selector-de-rutinas.svelte';
	import { diaLargo } from '$lib/fechas';
	import { habitosDeLaRutina } from '$lib/filtro-por-rutina';
	import { estadoDelDia } from '$lib/hoy.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// La pantalla arranca con lo que trajo el load y desde acá el estado lo maneja el módulo del día,
	// que pinta el toque al instante y revierte si el servidor dice que no.
	// svelte-ignore state_referenced_locally
	const estado = estadoDelDia(data.dia);

	// El filtro por rutina (HU-RUT-04) proyecta el mismo estado del día: marcar dentro del filtro
	// marca el hábito real. Cambiar de rutina sólo cambia `?rutinaId=` y el load trae su orden.
	const visibles = $derived(
		data.rutina === null ? estado.dia.habitos : habitosDeLaRutina(estado.dia.habitos, data.rutina)
	);

	function elegirRutina(rutinaId: number | null) {
		const consulta = rutinaId === null ? '' : `?rutinaId=${rutinaId}`;

		// eslint-disable-next-line svelte/no-navigation-without-resolve -- la ruta sí está resuelta; se le suma la consulta
		void goto(`${resolve('/(app)/hoy')}${consulta}`, { replace: true, reset: false });
	}
</script>

<svelte:head>
	<title>Javito · Hoy</title>
</svelte:head>

<main class="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 py-6 sm:py-10">
	<header class="flex flex-col gap-1">
		<div class="flex items-center justify-between gap-3">
			<h1 class="text-3xl font-semibold tracking-tight">Hoy</h1>
			<Button
				variant="outline"
				size="sm"
				href={resolve('/(app)/habitos')}
				aria-label="Nuevo hábito"
				title="Nuevo hábito"
			>
				<PlusIcon aria-hidden="true" />
				Nuevo
			</Button>
		</div>
		<div class="flex flex-wrap items-baseline gap-x-3">
			<p class="text-sm text-foreground/85 dark:text-muted-foreground">
				{diaLargo(estado.dia.fecha)}
			</p>
			<Reloj />
		</div>
		<ResumenDelDia habitos={visibles} />
	</header>

	{#if data.rutinas.length > 0}
		<SelectorDeRutinas
			rutinas={data.rutinas}
			seleccionada={data.rutina?.id ?? null}
			alElegir={elegirRutina}
			conTodos
			sinInactivas
		/>
	{/if}

	{#if estado.aviso}
		<Alert variant="destructive" role="alert">
			<AlertDescription>{estado.aviso}</AlertDescription>
			<AlertAction>
				<Button type="button" variant="outline" size="sm" onclick={() => estado.descartarAviso()}>
					Cerrar
				</Button>
			</AlertAction>
		</Alert>
	{/if}

	{#if estado.dia.habitos.length === 0}
		<Empty class="rounded-xl border border-border bg-card">
			<EmptyHeader>
				<EmptyTitle>Sin hábitos activos</EmptyTitle>
				<EmptyDescription>
					Todavía no tenés hábitos activos.
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a
						href={resolve('/(app)/habitos')}
						class="font-medium text-primary underline-offset-4 hover:underline"
					>
						Crear uno en Hábitos
					</a>
				</EmptyDescription>
			</EmptyHeader>
		</Empty>
	{:else if visibles.length === 0}
		<RutinaVacia alVerTodos={() => elegirRutina(null)} />
	{:else}
		<ul class="flex flex-col gap-3">
			{#each visibles as habito (habito.id)}
				<FilaDelDia
					{habito}
					fecha={estado.dia.fecha}
					alternar={estado.alternar}
					subir={estado.subir}
					bajar={estado.bajar}
				/>
			{/each}
		</ul>
	{/if}
</main>
