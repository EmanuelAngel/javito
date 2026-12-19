export type PreferenciaDeTema = 'system' | 'light' | 'dark';

export const ORDEN_DE_TEMA: readonly PreferenciaDeTema[] = ['system', 'light', 'dark'];

export function siguienteTema(actual: PreferenciaDeTema): PreferenciaDeTema {
	const indice = ORDEN_DE_TEMA.indexOf(actual);
	if (indice === -1) return 'system';
	return ORDEN_DE_TEMA[(indice + 1) % ORDEN_DE_TEMA.length];
}

export function etiquetaDeTema(tema: PreferenciaDeTema): string {
	switch (tema) {
		case 'system':
			return 'Tema: sistema. Cambiar a claro';
		case 'light':
			return 'Tema: claro. Cambiar a oscuro';
		case 'dark':
			return 'Tema: oscuro. Cambiar a sistema';
	}
}
