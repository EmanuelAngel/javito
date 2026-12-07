<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { estadoDelCatalogo } from '$lib/catalogo-de-articulos.svelte';
	import CatalogoVacio from '$lib/components/catalogo-vacio.svelte';
	import FiltroDeCategorias from '$lib/components/filtro-de-categorias.svelte';
	import GrillaDeArticulos from '$lib/components/grilla-de-articulos.svelte';
	import { Alert, AlertAction, AlertDescription } from '$lib/components/ui/alert/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Spinner } from '$lib/components/ui/spinner/index.js';
	import { leerEnteroPositivo, leerPagina } from '$lib/paginado.svelte';

	// El estado vive en la URL (HU-ART-05: volver al catálogo conserva página y filtro): es la única
	// fuente, y todo cambio pasa por `navegar`. Pedidos y estado están en `catalogo-de-articulos`.
	const pagina = $derived(leerPagina(page.url.searchParams.get('pagina')));
	const categoriaId = $derived(leerEnteroPositivo(page.url.searchParams.get('categoriaId')));

	const pantalla = estadoDelCatalogo(resolve('/(app)/articulos'));
	const { catalogo, categorias } = pantalla;

	const cargando = $derived(categorias.cargando || catalogo.estado.cargando);
	const mensajeError = $derived(categorias.error || catalogo.estado.mensajeError);

	// El destacado es el primero de la primera página sin filtro: en una página interior o dentro de
	// una categoría, el orden ya lo dice todo y ninguna tarjeta tiene por qué gritar.
	const destacarElPrimero = $derived(pagina === 1 && categoriaId === null);

	onMount(() => void pantalla.cargarCategorias());

	// Sigue página y filtro, y nada más: `cargar` sólo escribe estado y no se vuelve a disparar.
	$effect(() => void catalogo.cargar(pagina, categoriaId));

	function reintentar() {
		void pantalla.cargarCategorias();
		void catalogo.cargar(pagina, categoriaId);
	}

	const irAPagina = (destino: number) => pantalla.navegar({ categoriaId, pagina: destino });

	// Cambiar el filtro vuelve a la página 1: la 3 de todo el catálogo no es la 3 de una categoría.
	const elegirCategoria = (destino: number | null) =>
		pantalla.navegar({ categoriaId: destino, pagina: 1 });
</script>

<svelte:head>
	<title>Javito · Artículos</title>
</svelte:head>

<main class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-10">
	<header class="flex flex-col gap-1">
		<h1 class="text-3xl font-semibold tracking-tight">Artículos</h1>
		<!-- Mientras carga queda el total anterior, atenuado: si la línea desapareciera, todo lo de
		     abajo subiría y volvería a bajar al llegar la respuesta. -->
		{#if catalogo.estado.pagina}
			{@const total = catalogo.estado.pagina.totalDeRegistros}
			<p class="text-sm text-muted-foreground transition-opacity {cargando ? 'opacity-50' : ''}">
				{total}
				{total === 1 ? 'artículo' : 'artículos'}
				{categoriaId === null ? 'en total' : 'en esta categoría'}
			</p>
		{/if}
	</header>

	<FiltroDeCategorias
		categorias={categorias.lista}
		seleccionada={categoriaId}
		alElegir={elegirCategoria}
	/>

	{#if mensajeError}
		<Alert variant="destructive" role="alert">
			<AlertDescription>{mensajeError}</AlertDescription>
			<AlertAction>
				<Button type="button" variant="outline" size="xs" onclick={reintentar}>Reintentar</Button>
			</AlertAction>
		</Alert>
	{/if}

	{#if cargando && catalogo.estado.pagina === null}
		<!-- Primera carga: nunca una pantalla en blanco mientras se pide. -->
		<div class="flex items-center gap-2 py-10 text-sm text-muted-foreground">
			<Spinner aria-label="Cargando artículos" />
			<span>Cargando artículos…</span>
		</div>
	{:else if catalogo.estado.pagina}
		{@const actual = catalogo.estado.pagina}
		<div class="flex flex-col gap-4" aria-busy={cargando}>
			{#if !catalogo.hayElementos}
				<CatalogoVacio
					paginaInexistente={catalogo.paginaInexistente}
					filtrado={categoriaId !== null}
					pagina={actual.pagina}
					totalDePaginas={actual.totalDePaginas}
					alIrALaUltima={() => irAPagina(catalogo.ultimaPagina)}
				/>
			{:else}
				<GrillaDeArticulos
					{actual}
					{cargando}
					{destacarElPrimero}
					categoriaDe={pantalla.nombreDe}
					detalleDe={(id) => pantalla.detalleDe(id, { categoriaId, pagina })}
					alCambiarDePagina={irAPagina}
				/>
			{/if}
		</div>
	{/if}
</main>
