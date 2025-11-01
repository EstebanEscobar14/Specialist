import { SweetAlertIcon } from 'sweetalert2';

export enum DialogType {
  SUCCESS = 'success',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
  QUESTION = 'question'
}

export interface DialogConfig {
  title: string;
  text?: string;
  type?: DialogType;
  confirmButtonText?: string;
  cancelButtonText?: string;
  showCancelButton?: boolean;
  timer?: number;
}

export interface DialogTheme {
  backgroundColor: string;
  textColor: string;
  confirmColor: string;
  cancelColor: string;
}

export interface DialogTypeMapEntry {
  icon: SweetAlertIcon;
  timer: number;
  confirmColorVar?: string;
}

export type DialogTypeMap = Record<DialogType, DialogTypeMapEntry>;


export const ALLOWED_IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'svg', 'webp'];
export const MAX_IMAGE_SIZE_MB = 5;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
export const DEFAULT_FALLBACK_IMAGE = '/images/fallback.png';
