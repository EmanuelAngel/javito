import { expect, test } from '@playwright/test';

// RUT-04: filtrar el día por rutina. Cubre que la rutina muestra sólo sus hábitos y en su orden
// (S13), que se vuelve a ver todos (S14), que marcar dentro del filtro marca el hábito real (S15) y
// que el selector ofrece sólo las rutinas activas (S10).
//
// Corre contra la base de desarrollo con las rutinas del seed. Marca «Respiración cuadrada» y la
// desmarca al final, así que el registro de hoy queda como estaba.

const MANANA = [
	'Hidratación con agua',
	'Liberación de cuello y hombros',
	'Respiración cuadrada',
	'Meditar'
];

test('filtrar el día por rutina', async ({ page }) => {
	await page.goto('/hoy');
	await page.getByLabel('Email').fill('usuario@javito.local');
	await page.getByLabel('Contraseña').fill('Javito2026');
	await page.getByRole('button', { name: 'Entrar' }).click();
	await expect(page).toHaveURL(/\/hoy$/);

	// El selector son píldoras (botones con aria-pressed) dentro de un grupo con nombre. «Todos» es la
	// primera, y es la que viene marcada.
	const selector = page.getByRole('group', { name: 'Elegir rutina' });
	const pastilla = (nombre: string) => selector.getByRole('button', { name: nombre, exact: true });
	const filas = page.getByRole('listitem');

	// S10: la rutina desactivada del seed no se ofrece. La base de desarrollo tiene además una rutina
	// activa, «Tarde», que no está en el seed: no se la afirma en la lista, sólo que las del seed siguen.
	await expect(pastilla('Noche')).toBeVisible();
	const ofrecidas = (await selector.getByRole('button').allTextContents()).map((texto) =>
		texto.trim()
	);
	expect(ofrecidas).not.toContain('Vacaciones');
	expect(ofrecidas).toEqual(
		expect.arrayContaining(['Todos', 'Mañana', 'Corte de escritorio', 'Noche'])
	);
	await expect(selector.getByRole('button', { pressed: true })).toHaveText(['Todos']);
	const todas = await filas.count();

	// S13: sólo los hábitos de la rutina, en el orden de la rutina.
	await pastilla('Mañana').click();
	await expect(page).toHaveURL(/\/hoy\?rutinaId=1$/);
	await expect(selector.getByRole('button', { pressed: true })).toHaveText(['Mañana']);
	await expect(filas).toHaveCount(MANANA.length);
	for (const [indice, titulo] of MANANA.entries()) {
		await expect(filas.nth(indice)).toContainText(titulo);
	}

	// S15: marcar dentro del filtro marca el hábito real, que se ve marcado sin el filtro. Es un
	// hábito sí/no: su fila tiene un solo botón, el que alterna, y como es sólo un ícono su nombre
	// accesible es «Hecho: título».
	const marcar = (titulo: string) =>
		filas.filter({ hasText: titulo }).getByRole('button', { name: `Hecho: ${titulo}` });
	// El toque se pinta al instante y el pedido sigue en vuelo: hay que esperarlo antes de recargar,
	// o la recarga lo corta.
	const guardado = () =>
		page.waitForResponse((r) => r.url().includes('/api/') && r.request().method() !== 'GET');
	const respiracion = marcar('Respiración cuadrada');
	const antes = await respiracion.getAttribute('aria-pressed');
	await Promise.all([guardado(), respiracion.click()]);
	await expect(respiracion).not.toHaveAttribute('aria-pressed', antes ?? '');

	// S14: volver a ver todos.
	await pastilla('Todos').click();
	await expect(page).toHaveURL(/\/hoy$/);
	await expect(filas).toHaveCount(todas);
	await expect(marcar('Respiración cuadrada')).not.toHaveAttribute('aria-pressed', antes ?? '');

	// El estado sobrevive a recargar: lo guardó el servidor, no la vista.
	await page.reload();
	await expect(marcar('Respiración cuadrada')).not.toHaveAttribute('aria-pressed', antes ?? '');

	// Deja el registro de hoy como estaba.
	await Promise.all([guardado(), marcar('Respiración cuadrada').click()]);
	await expect(marcar('Respiración cuadrada')).toHaveAttribute('aria-pressed', antes ?? '');

	// Un id que no es de una rutina activa propia muestra todos: la desactivada (4) y la ajena (5).
	for (const id of [4, 5]) {
		await page.goto(`/hoy?rutinaId=${id}`);
		await expect(filas).toHaveCount(todas);
		await expect(selector.getByRole('button', { pressed: true })).toHaveText(['Todos']);
	}
});
