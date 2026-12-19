<script lang="ts">
	import MonitorIcon from '@lucide/svelte/icons/monitor';
	import MoonIcon from '@lucide/svelte/icons/moon';
	import SunIcon from '@lucide/svelte/icons/sun';
	import { resetMode, setMode, userPrefersMode } from 'mode-watcher';
	import { etiquetaDeTema, siguienteTema } from '$lib/tema';

	const temaActual = $derived(userPrefersMode.current);
	const etiqueta = $derived(etiquetaDeTema(temaActual));

	function ciclarTema() {
		const siguiente = siguienteTema(temaActual);
		if (siguiente === 'system') {
			resetMode();
		} else {
			setMode(siguiente);
		}
	}
</script>

<!-- Un solo control de tema para todo el shell: vive en el header de (app) y por eso aparece
	en todas las pantallas. ModeWatcher (raíz) aplica la clase .dark y sigue al sistema en 'system'. -->
<button
	type="button"
	onclick={ciclarTema}
	aria-label={etiqueta}
	title={etiqueta}
	class="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-accent"
>
	{#if temaActual === 'system'}
		<MonitorIcon class="size-4" />
	{:else if temaActual === 'light'}
		<SunIcon class="size-4" />
	{:else}
		<MoonIcon class="size-4" />
	{/if}
</button>
