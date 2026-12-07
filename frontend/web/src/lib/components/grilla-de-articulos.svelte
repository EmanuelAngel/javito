<script lang="ts">
	import type { ArticuloDelCatalogo, Pagina } from '$lib/api/articulos';
	import Paginador from '$lib/components/paginador.svelte';
	import TarjetaDeArticulo from '$lib/components/tarjeta-de-articulo.svelte';
	import { Spinner } from '$lib/components/ui/spinner/index.js';

	// La página del catálogo con artículos: las tarjetas y, si hay más de una página, el paginador.
	//
	// El primer artículo de la página 1 sin filtro es destacado: se queda con dos columnas y con la
	// portada grande. Lo decide la pantalla, que es la que sabe en qué página y con qué filtro está.
	type Props = {
		actual: Pagina<ArticuloDelCatalogo>;
		cargando: boolean;
		destacarElPrimero: boolean;
		categoriaDe: (categoriaId: number) => string;
		detalleDe: (articuloId: number) => string;
		alCambiarDePagina: (pagina: number) => void;
	};

	let { actual, cargando, destacarElPrimero, categoriaDe, detalleDe, alCambiarDePagina }: Props =
		$props();
</script>

{#if cargando}
	<!-- Cambio de página o de filtro: la lista anterior queda mientras llega la nueva. -->
	<div class="flex items-center gap-2 text-sm text-muted-foreground">
		<Spinner aria-label="Cargando artículos" />
		<span>Cargando artículos…</span>
	</div>
{/if}

<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
	{#each actual.elementos as articulo, indice (articulo.id)}
		{@const destacada = destacarElPrimero && indice === 0}
		<!-- La destacada ocupa las dos columnas de `sm` y dos de las tres de `lg`: es una fila de
		     lectura, no una tarjeta más grande en un costado. -->
		<li class={destacada ? 'sm:col-span-2' : ''}>
			<TarjetaDeArticulo
				{articulo}
				categoria={categoriaDe(articulo.categoriaId)}
				href={detalleDe(articulo.id)}
				{destacada}
			/>
		</li>
	{/each}
</ul>

{#if actual.totalDePaginas > 1}
	<Paginador
		pagina={actual.pagina}
		totalDePaginas={actual.totalDePaginas}
		alCambiar={alCambiarDePagina}
	/>
{/if}
