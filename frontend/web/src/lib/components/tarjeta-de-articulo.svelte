<script lang="ts">
	import type { ArticuloDelCatalogo } from '$lib/api/articulos';
	// El chip trae la tabla de acentos de la categoría, y su `acentoDe` la misma cuenta: acá se reusa
	// en vez de repetirla, para que un artículo sin portada se acentúe con el color de su categoría.
	import ChipDeCategoria, { acentoDe } from '$lib/components/chip-de-categoria.svelte';
	import { urlDeArchivo } from '$lib/config';
	import { fechaRelativa } from '$lib/fecha-relativa';

	// Una tarjeta del catálogo (HU-ART-04). Muestra los cinco datos de la historia. La categoría llega
	// resuelta porque la API manda el id y el join no existe en el servidor: el SPA ya tiene el
	// catálogo completo para el filtro.
	//
	// En el celular la tarjeta es una fila —miniatura cuadrada a la izquierda, texto a la derecha—
	// porque entran más artículos por pantalla; desde `sm` vuelve a ser la tarjeta vertical de la
	// grilla. `destacada` es la del primer lugar de la página 1 sin filtro: ocupa dos columnas y se
	// queda con la portada grande y el resumen largo.
	let {
		articulo,
		categoria,
		href,
		destacada = false
	}: {
		articulo: ArticuloDelCatalogo;
		categoria: string;
		/** El detalle (HU-ART-05). Lo arma el catálogo, que sabe en qué página y filtro está. */
		href: string;
		destacada?: boolean;
	} = $props();

	// Fecha de la tarjeta: «hoy», «ayer», «hace 3 días» o el dd/mm/aaaa de siempre. El `title` guarda
	// el dd/mm/aaaa completo y el `datetime` el aaaa-mm-dd del contrato, así el dato nunca se pierde.
	const fecha = $derived(fechaRelativa(articulo.fechaPublicacion));

	const acento = $derived(acentoDe(categoria));

	// El id lo arma el artículo: una tarjeta por artículo y por página. El enlace toma el título como
	// nombre accesible con `aria-labelledby`, así quien usa un lector escucha «Tortilla de papa» y no
	// todo el contenido de la tarjeta.
	const idDelTitulo = $derived(`titulo-del-articulo-${articulo.id}`);
</script>

<!-- Toda la tarjeta lleva al detalle (HU-ART-05): es el destino acordado en `ux-brief.md`. El
	 `href` ya viene resuelto por el catálogo, con su query; acá sólo se usa. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<a
	{href}
	aria-labelledby={idDelTitulo}
	data-destacada={destacada ? 'true' : undefined}
	class="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
	{#if !articulo.imagenPortadaUrl}
		<!-- Sin portada no hay hueco gris ni ícono repetido: el color de la categoría es el acento que
		     la identifica, y la franja es lo que mantiene parejas de alto a las tarjetas del listado. -->
		<span
			data-slot="acento-de-categoria"
			aria-hidden="true"
			class="h-1.5 w-full shrink-0 {acento.fondo}"
		></span>
	{/if}

	<div class="flex flex-1 gap-3 p-3 sm:flex-col sm:gap-0 sm:p-0">
		{#if articulo.imagenPortadaUrl}
			<!-- Decorativa: el nombre accesible de la tarjeta es el título. Miniatura cuadrada en la fila
			     del celular y portada ancha en la grilla de escritorio. -->
			<img
				src={urlDeArchivo(articulo.imagenPortadaUrl)}
				alt=""
				class="shrink-0 rounded-lg object-cover {destacada ? 'size-28' : 'size-24'} {destacada
					? 'sm:aspect-[2/1]'
					: 'sm:aspect-video'} sm:size-auto sm:w-full sm:rounded-none"
			/>
		{/if}

		<div class="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2 sm:p-4">
			<!-- La categoría es la etiqueta de la tarjeta y va arriba del título: dice de qué se habla
			     antes de decir qué es. -->
			<!-- `self-start`: en la columna flex el chip se estiraba de lado a lado de la tarjeta. -->
			<span class="self-start"><ChipDeCategoria nombre={categoria} /></span>

			<h3
				id={idDelTitulo}
				class="line-clamp-3 text-base leading-tight font-semibold sm:line-clamp-none sm:text-lg {destacada
					? 'sm:text-xl'
					: ''}"
			>
				{articulo.titulo}
			</h3>

			<p
				class="line-clamp-2 text-sm text-muted-foreground {destacada
					? 'sm:line-clamp-6'
					: 'sm:line-clamp-3'}"
			>
				{articulo.resumen}
			</p>

			<time
				class="mt-auto pt-1 text-xs text-muted-foreground"
				datetime={articulo.fechaPublicacion}
				title={fecha.completa}>{fecha.etiqueta}</time
			>
		</div>
	</div>
</a>
