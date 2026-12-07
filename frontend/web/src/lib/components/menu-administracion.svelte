<script lang="ts">
	import type { Component } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import FileTextIcon from '@lucide/svelte/icons/file-text';
	import PenLineIcon from '@lucide/svelte/icons/pen-line';
	import ShieldIcon from '@lucide/svelte/icons/shield';
	import TagIcon from '@lucide/svelte/icons/tag';
	import UsersIcon from '@lucide/svelte/icons/users';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import { cn } from '$lib/utils.js';

	type Enlace = { titulo: string; icono: Component; href: string };

	// Los mismos rótulos que NavMobile: «Artículos» a secas es el catálogo, el rótulo largo evita
	// dos enlaces iguales. Las rutas van con `resolve`: el route id dentro de (app) es el que
	// conoce SvelteKit, y así el href sigue a la ruta si algún día se mueve.
	const enlaces: Enlace[] = [
		{ titulo: 'Publicar', href: resolve('/(app)/articulos/nuevo'), icono: PenLineIcon },
		{ titulo: 'Categorías', href: resolve('/(app)/admin/categorias'), icono: TagIcon },
		{
			titulo: 'Administrar artículos',
			href: resolve('/(app)/admin/articulos'),
			icono: FileTextIcon
		},
		{ titulo: 'Usuarios', href: resolve('/(app)/admin/usuarios'), icono: UsersIcon }
	];

	// Igual que en NavMobile: el activo es el prefijo más largo (en /articulos/nuevo marca
	// «Publicar» y no además el catálogo, que también lo prefija).
	const hrefActivo = $derived(
		enlaces
			.filter(({ href }) => page.url.pathname === href || page.url.pathname.startsWith(`${href}/`))
			.reduce(
				(masLargo, enlace) => (enlace.href.length > masLargo.length ? enlace.href : masLargo),
				''
			)
	);

	// El ítem del menú es un `<a>` de verdad (con `href`), no un botón que navega a mano:
	// bits-ui le pasa por el snippet `child` el rol `menuitem`, la tabulación del menú y el
	// cierre al elegir, y el ancla conserva la navegación real de SvelteKit.
	function clasesDelItem(props: { class?: string }, activo: boolean) {
		return cn(
			props.class,
			'w-full',
			// En el menú el texto sigue gris como el resto de la nav, salvo el activo.
			activo ? 'text-foreground' : 'text-muted-foreground'
		);
	}
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<!-- El trigger usa el estilo de los enlaces de la nav: es un botón, pero se lee como
					uno más de la fila. `data-[state=open]` lo destaca mientras el menú está abierto. -->
			<button
				{...props}
				type="button"
				class="inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground"
			>
				<ShieldIcon class="size-4" />
				Administración
				<ChevronDownIcon class="size-3.5" />
			</button>
		{/snippet}
	</DropdownMenu.Trigger>

	<!-- min-w-48: el contenido hereda el ancho del ancla, que no alcanza para
			«Administrar artículos» en una sola línea. -->
	<DropdownMenu.Content class="min-w-48">
		{#each enlaces as { titulo, href, icono: Icono } (href)}
			{@const activo = href === hrefActivo}
			<DropdownMenu.Item>
				{#snippet child({ props })}
					<!-- El href sale de la lista `enlaces`, armada con resolve() arriba; el linter no
						 lo ve a través de la variable, y next-line no cubre un atributo repartido
						 en varias líneas por prettier: disable/enable acota el bloque. -->
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						{...props}
						{href}
						aria-current={activo ? 'page' : undefined}
						class={clasesDelItem(props, activo)}
					>
						<Icono class="size-4" />
						{titulo}
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				{/snippet}
			</DropdownMenu.Item>
		{/each}
	</DropdownMenu.Content>
</DropdownMenu.Root>
