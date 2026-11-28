<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import { Button } from '$lib/components/ui/button/index.js';
	import {
		Empty,
		EmptyContent,
		EmptyDescription,
		EmptyHeader,
		EmptyMedia,
		EmptyTitle
	} from '$lib/components/ui/empty/index.js';

	// El filtro por rutina de /hoy no deja ningún hábito: explica por qué y ofrece volver a todos.
	let { alVerTodos }: { alVerTodos: () => void } = $props();
</script>

<Empty class="rounded-xl border border-border bg-card">
	<EmptyHeader>
		<EmptyMedia variant="icon">
			<SearchIcon aria-hidden="true" />
		</EmptyMedia>
		<EmptyTitle>Esta rutina no tiene hábitos activos</EmptyTitle>
		<!-- Mismo texto secundario que el resto de /hoy: claro lo lleva a foreground/85 (AA sobre
		     la tarjeta), oscuro conserva el gris del tema, que ya pasa 4.5:1. -->
		<EmptyDescription class="text-foreground/85 dark:text-muted-foreground">
			Ninguno de sus hábitos está activo, o todavía no tiene ninguno asignado.
		</EmptyDescription>
	</EmptyHeader>
	<EmptyContent>
		<Button
			type="button"
			variant="outline"
			size="sm"
			class="min-h-11 pointer-fine:min-h-0"
			onclick={alVerTodos}
		>
			Ver todos los hábitos
		</Button>
	</EmptyContent>
</Empty>
