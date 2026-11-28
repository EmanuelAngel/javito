<script lang="ts">
	import type { HabitoDelDia } from '$lib/api/dias';
	import { resumenDelDia } from '$lib/resumen-del-dia';

	let { habitos }: { habitos: HabitoDelDia[] } = $props();

	const resumen = $derived(resumenDelDia(habitos));
	const cuotas = $derived(
		resumen.cuotas
			? ` · cuotas semanales: ${resumen.cuotas.cumplidas} de ${resumen.cuotas.total}`
			: ''
	);
</script>

<!-- `status` anuncia el cambio cuando se marca un hábito; el texto es neutro a propósito: sin
     porcentaje, sin racha y sin rojo cuando falta (PRODUCT.md, «neutro no es fracaso»). -->
<p role="status" class="text-sm text-foreground/85 tabular-nums dark:text-muted-foreground">
	{resumen.hechos} de {resumen.total} hoy{cuotas}
</p>
