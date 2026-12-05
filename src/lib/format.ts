import type { BoxSize, ProductCondition, ProductStatus } from '../types/database';

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2).replace('.', ',')} kg`;
  }
  return `${grams} g`;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(iso));
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function parseCurrencyInputToCents(value: string): number {
  const digits = value.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

export function formatCentsForInput(cents: number): string {
  if (!cents) return '';
  return (cents / 100).toFixed(2).replace('.', ',');
}

export const PRODUCT_CONDITIONS: ProductCondition[] = [
  'Novo com etiqueta',
  'Seminovo impecável',
  'Bom estado',
  'Vintage',
];

export const BOX_LABELS: Record<BoxSize, string> = {
  pequena: 'Caixa Pequena (até 20×15×10 cm)',
  media: 'Caixa Média (até 30×25×15 cm)',
  grande: 'Caixa Grande (até 45×35×25 cm)',
};

export const STATUS_LABELS: Record<ProductStatus, string> = {
  disponivel: 'Disponível',
  reservado: 'Reservado',
  vendido: 'Vendido',
};
