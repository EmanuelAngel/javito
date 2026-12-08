<script lang="ts">
	import { onMount } from 'svelte';

	let { class: clase = '' }: { class?: string } = $props();

	// Arranca vacío y se llena al montar: así el HTML prerenderizado no trae una hora vieja y el
	// marcador de posición ocupa el mismo ancho que la hora real (no hay salto de layout).
	let ahora = $state<Date | null>(null);

	const formato = new Intl.DateTimeFormat('es-AR', {
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	});

	onMount(() => {
		ahora = new Date();
		const intervalo = setInterval(() => (ahora = new Date()), 1000);
		return () => clearInterval(intervalo);
	});
</script>

<!-- La hora cambia cada segundo: sin `aria-live` para que un lector de pantalla no la repita. -->
<time
	datetime={ahora?.toISOString()}
	class="text-sm text-foreground/85 tabular-nums dark:text-muted-foreground {clase}"
>
	{ahora ? formato.format(ahora) : '--:--'}
</time>
