/**
 * Error and success messages used throughout the application.
 * Centralized to maintain consistency and facilitate i18n implementation.
 */
export const ERROR_MESSAGES = {
  // Balance related
  INSUFFICIENT_BALANCE: 'Saldo insuficiente para suscribirse al fondo.',
  NOT_SUBSCRIBED: 'No estás suscrito a este fondo.',

  // Fund operations
  SUBSCRIBE_ERROR: 'Error al suscribirse al fondo. Por favor, intenta de nuevo.',
  CANCEL_ERROR: 'Error al cancelar la suscripción. Por favor, intenta de nuevo.',
  LOAD_FUNDS_ERROR: 'Error al cargar los fondos. Por favor, intenta de nuevo.',
  LOAD_TRANSACTIONS_ERROR: 'Error al cargar las transacciones. Por favor, intenta de nuevo.',
};

export const SUCCESS_MESSAGES = {
  SUBSCRIBE_SUCCESS: (fundName: string) => `Suscripción al fondo ${fundName} realizada con éxito.`,
  CANCEL_SUCCESS: (fundName: string) => `Suscripción al fondo ${fundName} cancelada con éxito.`,
};
