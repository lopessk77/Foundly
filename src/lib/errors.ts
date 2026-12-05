export function getFriendlyErrorMessage(error: unknown, fallback = 'Algo não saiu como esperado. Tente novamente em instantes.'): string {
  if (!error) return fallback;

  const message =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : typeof error === 'object' && 'message' in error
          ? String((error as { message: unknown }).message)
          : '';

  const lower = message.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos. Confira seus dados e tente novamente.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Sem conexão no momento. Verifique sua internet e tente novamente.';
  }
  if (lower.includes('row-level security') || lower.includes('permission denied')) {
    return 'Você não tem permissão para realizar esta ação.';
  }
  if (lower.includes('duplicate key')) {
    return 'Já existe um item cadastrado com essas informações.';
  }
  if (lower.includes('violates foreign key')) {
    return 'Esta peça já possui vínculo com pedidos e não pode ser excluída. Você pode pausá-la.';
  }

  return fallback;
}
