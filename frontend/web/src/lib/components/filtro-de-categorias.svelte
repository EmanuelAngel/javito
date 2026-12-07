<script lang="ts" module>
	// Con muchas categorías la fila de pastillas deja de entrar de un vistazo en el celular: a partir
	// de acá vuelve el desplegable nativo, que ocupa una línea y no se recorre de costado. El umbral
	// vive acá y no en la pantalla para que el corte sea uno solo.
	export const MAXIMO_DE_PASTILLAS = 8;
</script>

<script lang="ts">
	import type { Categoria } from '$lib/api/categorias';
	import { NativeSelect, NativeSelectOption } from '$lib/components/ui/native-select/index.js';

	// El filtro del catálogo (HU-ART-04). Las categorías son pocas y no se buscan ni se paginan
	// (ux-brief.md), así que se eligen de un toque: una pastilla por categoría activa más «Todas».
	//
	// Sólo lee el control: la elección vive en la URL y la escribe la pantalla, igual que el selector
	// de rutinas de /hoy. El componente no guarda estado ni navega.
	type Props = {
		categorias: Categoria[];
		seleccionada: number | null;
		alElegir: (categoriaId: number | null) => void;
	};

	let { categorias, seleccionada, alElegir }: Props = $props();

	// El patrón de pastillas es el de la tira de rutinas de /hoy: 44px de alto con el dedo y la altura
	// del texto con mouse, fila que se corre de costado y se recorta con una máscara en el borde.
	const PASTILLA =
		'inline-flex min-h-11 shrink-0 items-center rounded-full border px-3.5 py-2 text-sm font-medium transition active:scale-95 pointer-fine:min-h-0';
	const APAGADA = 'border-border bg-background text-muted-foreground hover:text-foreground';
	const ENCENDIDA = 'border-transparent bg-primary/15 text-foreground ring-1 ring-primary/30';

	const conPastillas = $derived(categorias.length <= MAXIMO_DE_PASTILLAS);

	// El desplegable es el camino de siempre, con el mismo `value` que la URL: cambiar la opción pide
	// la categoría y la pantalla vuelve a la página 1.
	function elegirDelDesplegable(evento: Event) {
		const valor = (evento.currentTarget as HTMLSelectElement).value;

		alElegir(valor === '' ? null : Number(valor));
	}
</script>

<div class="flex flex-col gap-1.5">
	<span class="text-sm font-medium" id="catalogo-categoria">Categoría</span>

	{#if conPastillas}
		<!-- `py-1` y no `pb-1`: `overflow-x-auto` recorta también en vertical y con padding sólo abajo
		     el anillo de la pastilla activa se cortaba contra el borde de arriba. -->
		<div
			role="group"
			aria-labelledby="catalogo-categoria"
			class="-mx-1 flex [scrollbar-width:none] gap-2 overflow-x-auto mask-r-from-[calc(100%-2rem)] px-1 py-1 pr-8"
		>
			<button
				type="button"
				aria-pressed={seleccionada === null}
				class="{PASTILLA} {seleccionada === null ? ENCENDIDA : APAGADA}"
				onclick={() => alElegir(null)}
			>
				Todas
			</button>

			{#each categorias as categoria (categoria.id)}
				<button
					type="button"
					aria-pressed={seleccionada === categoria.id}
					class="{PASTILLA} {seleccionada === categoria.id ? ENCENDIDA : APAGADA}"
					onclick={() => alElegir(categoria.id)}
				>
					{categoria.nombre}
				</button>
			{/each}
		</div>
	{:else}
		<NativeSelect
			id="catalogo-categoria"
			class="w-full sm:max-w-xs"
			value={seleccionada === null ? '' : String(seleccionada)}
			onchange={elegirDelDesplegable}
		>
			<NativeSelectOption value="">Todas las categorías</NativeSelectOption>
			{#each categorias as categoria (categoria.id)}
				<NativeSelectOption value={categoria.id}>{categoria.nombre}</NativeSelectOption>
			{/each}
		</NativeSelect>
	{/if}
</div>
