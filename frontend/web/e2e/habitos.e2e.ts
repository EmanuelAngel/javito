import { expect, test, type Page } from '@playwright/test';

// S10: el recorrido de mis hábitos y el día, el que cierra la Puerta 2 del plan.
//
// Cubre el alta por la UI (HAB-01), el listado (HAB-02), la edición (HAB-03) y marcar el día sin
// recargar (REG-01), con el contador subiendo y bajando de la meta. El hábito es propio y descartable
// a propósito: el seed del usuario de prueba guarda el histórico que cuenta la semana de la cátedra
// («Ejercicio pesado» va 2 de 3) y este recorrido no lo toca.
//
// Corre contra la base de desarrollo. Si el hábito quedó de una corrida anterior se reusa, y la prueba
// lo devuelve a cero, así puede repetirse sin resetear nada. `pnpm db:reset` lo borra.

const NOMBRE = 'Prueba e2e';

const USUARIO = {
	email: 'usuario@javito.local',
	password: 'Javito2026'
};

/**
 * El aviso de svelte-sonner: cada toast es un `<li data-sonner-toast>` y su texto vive adentro.
 * Se busca por ese atributo y no por el texto suelto para no depender de cuántas coincidencias
 * haya en el DOM, y se toma el primero porque un mismo aviso puede repetirse (dos guardados, por
 * ejemplo) y el primero es el que sigue en pantalla.
 */
function toasts(page: Page, texto: string) {
	return page.locator('[data-sonner-toast]').filter({ hasText: texto }).first();
}

test('mis hábitos: alta por la UI y marcar el día sin recargar', async ({ page }) => {
	// 1. Sin sesión, la ruta privada manda al login y recuerda el destino.
	await page.goto('/habitos');
	await expect(page).toHaveURL(/\/login\?destino=/);

	await page.getByLabel('Email').fill(USUARIO.email);
	await page.getByLabel('Contraseña').fill(USUARIO.password);
	await page.getByRole('button', { name: 'Entrar' }).click();

	await expect(page).toHaveURL(/\/habitos$/);
	await expect(page.getByRole('heading', { name: 'Hábitos' })).toBeVisible();

	// 2. Alta por AJAX. Si la fila ya existe de una corrida anterior, se reusa: el alta no es
	//    idempotente por nombre, así que no se puede volver a mandar a ciegas.
	const enElListado = page.locator('[data-test="fila-habito"]').filter({ hasText: NOMBRE });

	if ((await enElListado.count()) === 0) {
		await page.getByLabel('Título', { exact: true }).fill(NOMBRE);
		await page.getByLabel('Categoría').selectOption({ label: 'Cuerpo' });
		await page.getByLabel('Tipo').selectOption('contador');

		// Meta y unidad sólo se piden para un contador.
		await page.getByLabel('Meta').fill('3');
		await page.getByLabel('Unidad').fill('vasos');

		await page.getByRole('button', { name: 'Crear hábito' }).click();

		// El alta avisa con el nombre del hábito nuevo.
		await expect(toasts(page, `Hábito «${NOMBRE}» creado`)).toBeVisible();
	}

	// 3. El listado muestra categoría y frecuencia, que es lo que pide HAB-02.
	await expect(enElListado).toBeVisible();
	await expect(enElListado).toContainText('Cuerpo');
	await expect(enElListado).toContainText('Todos los días');

	// 3b. Editar (S1): la fila carga el formulario, se corrige la meta y vuelve a quedar en 3, para
	//     que el recorrido del día de abajo no dependa de esta corrida.
	await enElListado.getByRole('button', { name: 'Editar' }).click();
	await expect(page.getByRole('heading', { name: 'Editar hábito' })).toBeVisible();

	await page.getByLabel('Meta').fill('4');
	await page.getByRole('button', { name: 'Guardar cambios' }).click();

	// La edición avisa con el nombre del hábito corregido. El aviso se mira acá, antes del
	// segundo guardado, para que no haya dos toasts iguales en pantalla.
	await expect(toasts(page, `Hábito «${NOMBRE}» actualizado`)).toBeVisible();
	await expect(enElListado).toContainText('meta 4 vasos');

	await enElListado.getByRole('button', { name: 'Editar' }).click();
	await page.getByLabel('Meta').fill('3');
	await page.getByRole('button', { name: 'Guardar cambios' }).click();
	await expect(enElListado).toContainText('meta 3 vasos');

	// 4. En el día el hábito es un contador: se maneja con + y −, sin escribir números.
	await page.goto('/hoy');

	const enElDia = page.getByRole('listitem').filter({ hasText: NOMBRE });
	await expect(enElDia).toBeVisible();

	const sumar = enElDia.getByRole('button', { name: /Sumar/ });
	const restar = enElDia.getByRole('button', { name: /Restar/ });

	// Se normaliza a cero para que el resto de los pasos no dependa de corridas anteriores.
	for (let intento = 0; intento < 5 && (await restar.isEnabled()); intento++) {
		await restar.click();
	}

	await expect(enElDia).toContainText('0 / 3');

	// 5. Marcar: el valor cambia en la misma pantalla, sin recargar ni abrir un formulario.
	await sumar.click();
	await expect(enElDia).toContainText('1 / 3');
	await expect(page).toHaveURL(/\/hoy$/);

	await sumar.click();
	await expect(enElDia).toContainText('2 / 3');

	await sumar.click();
	await expect(enElDia).toContainText('3 / 3');

	// 6. Persistió: después de recargar, el día sigue diciendo lo mismo.
	await page.reload();
	await expect(page.getByRole('listitem').filter({ hasText: NOMBRE })).toContainText('3 / 3');

	// 7. Se puede bajar de la meta después de haberla alcanzado.
	const alVolver = page.getByRole('listitem').filter({ hasText: NOMBRE });
	await alVolver.getByRole('button', { name: /Restar/ }).click();
	await expect(alVolver).toContainText('2 / 3');

	// 8. Y queda en cero para la próxima corrida, que va a encontrar la fila ya creada.
	for (let intento = 0; intento < 3; intento++) {
		const bajar = page
			.getByRole('listitem')
			.filter({ hasText: NOMBRE })
			.getByRole('button', { name: /Restar/ });

		if (!(await bajar.isEnabled())) {
			break;
		}

		await bajar.click();
	}

	await expect(page.getByRole('listitem').filter({ hasText: NOMBRE })).toContainText('0 / 3');

	// 9. Archivar (HU-HAB-04) lo pasa al bloque de archivados sin recargar y lo saca del día…
	await page.goto('/habitos');
	await page
		.locator('[data-test="fila-habito"]')
		.filter({ hasText: NOMBRE })
		.getByRole('button', { name: 'Archivar' })
		.click();

	// Archivar avisa con el nombre del hábito archivado.
	await expect(toasts(page, `Hábito «${NOMBRE}» archivado`)).toBeVisible();

	const archivado = page.locator('[data-test="fila-archivado"]').filter({ hasText: NOMBRE });
	await expect(archivado).toBeVisible();
	await expect(page.locator('[data-test="fila-habito"]').filter({ hasText: NOMBRE })).toHaveCount(
		0
	);

	await page.goto('/hoy');
	await expect(page.getByRole('listitem').filter({ hasText: NOMBRE })).toHaveCount(0);

	// 10. …y reactivarlo lo devuelve al día como estaba. Termina activo: la próxima corrida lo reusa.
	await page.goto('/habitos');
	await page
		.locator('[data-test="fila-archivado"]')
		.filter({ hasText: NOMBRE })
		.getByRole('button', { name: 'Reactivar' })
		.click();

	// Reactivar avisa con el nombre del hábito reactivado.
	await expect(toasts(page, `Hábito «${NOMBRE}» reactivado`)).toBeVisible();

	await expect(page.locator('[data-test="fila-habito"]').filter({ hasText: NOMBRE })).toBeVisible();

	await page.goto('/hoy');
	await expect(page.getByRole('listitem').filter({ hasText: NOMBRE })).toContainText('0 / 3');
});
