// Reglamento, con el puntaje del mundial de rally. Lo usan el servidor, el modo solo y la pantalla
export const PENA = 5000; // por volver a la pista, a mano o solo
export const PUNTOS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], POWER = [5, 4, 3, 2, 1]; // POWER: puntos extra en la última del campeonato
export const puntosDe = (i, ultima) => (PUNTOS[i] || 0) + (ultima ? POWER[i] || 0 : 0);
export const penas = r => Math.max(0, Math.min(99, r | 0)) * PENA;
