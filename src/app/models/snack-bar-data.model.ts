/** Possible types for the snackbar message. */
export type SnackBarType = 'success' | 'error';

/** Data for the snackbar component. */
export interface SnackBarData {
  message: string;
  type?: SnackBarType;
}
