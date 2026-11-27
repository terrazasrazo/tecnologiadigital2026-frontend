import type { APIRoute } from 'astro';
import { authProxy } from '../../../lib/api/http';

/** Descarga del CSV con el detalle detrás de cada gráfico: `GET /api/stats/export`. */
export const GET = authProxy(() => '/api/stats/export');
