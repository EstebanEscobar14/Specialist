import { DialogType, DialogTypeMap } from "./dialog.model";


export const DIALOG_DEFAULTS = {
  cancelButtonText: 'Cancelar',
  confirmButtonText: 'Aceptar',
  showCancelButton: true,
  timerShort: 1800,
  timerMedium: 2500,
  timerLong: 4000
} as const;

export const DIALOG_THEME = {
  backgroundColor: getComputedStyle(document.documentElement)
    .getPropertyValue('--color-bg').trim(),
  textColor: getComputedStyle(document.documentElement)
    .getPropertyValue('--color-text').trim(),
  confirmColor: getComputedStyle(document.documentElement)
    .getPropertyValue('--color-primary').trim(),
  cancelColor: '#6c757d'
} as const;

export const DIALOG_TYPE_MAP: DialogTypeMap = {
  [DialogType.SUCCESS]: {
    icon: 'success',
    timer: DIALOG_DEFAULTS.timerShort,
    confirmColorVar: '--color-success'
  },
  [DialogType.ERROR]: {
    icon: 'error',
    timer: DIALOG_DEFAULTS.timerMedium,
    confirmColorVar: '--color-error'
  },
  [DialogType.WARNING]: {
    icon: 'warning',
    timer: DIALOG_DEFAULTS.timerMedium,
    confirmColorVar: '--color-warning'
  },
  [DialogType.INFO]: {
    icon: 'info',
    timer: DIALOG_DEFAULTS.timerMedium,
    confirmColorVar: '--color-primary'
  },
  [DialogType.QUESTION]: {
    icon: 'question',
    timer: DIALOG_DEFAULTS.timerLong,
    confirmColorVar: '--color-primary'
  }
};

export const DIALOG_MESSAGES = {
  create: {
    success: {
      title: '✅ Evento creado correctamente',
      text: 'El nuevo partido se ha guardado en la jornada seleccionada.',
      type: DialogType.SUCCESS,
    },
  },

  edit: {
    confirm: {
      title: '¿Guardar cambios?',
      text: 'Se actualizará la información del partido.',
      type: DialogType.QUESTION,
    },
    success: {
      title: 'Cambios guardados',
      text: 'El evento se ha actualizado correctamente.',
      type: DialogType.SUCCESS,
    },
  },

  delete: {
    confirm: {
      title: '¿Seguro que quieres eliminarlo?',
      text: 'Esta acción no se puede deshacer.',
      type: DialogType.WARNING,
    },
    secondConfirm: {
      title: '⚠️ Confirmar eliminación definitiva',
      text: '¿Eliminar el partido permanentemente?',
      type: DialogType.ERROR,
    },
    success: {
      title: 'Evento eliminado',
      text: 'El partido ha sido eliminado correctamente.',
      type: DialogType.SUCCESS,
    },
  },

  validation: {
    incomplete: {
      title: 'Campos incompletos',
      text: 'Por favor, rellena todos los campos antes de guardar.',
      type: DialogType.WARNING,
    },
    logoEmpty: {
      title: 'Imagen vacía',
      text: 'El logo no puede quedar vacío. Se usará la imagen por defecto.',
      type: DialogType.INFO,
    },
    logoFormat: {
      title: 'Formato no permitido',
      text: 'Solo se permiten imágenes PNG, JPG, JPEG, SVG o WEBP.',
      type: DialogType.WARNING,
    },
  },

  error: {
    title: '❌ Error inesperado',
    text: 'No se pudo completar la operación.',
    type: DialogType.ERROR,
  },
} as const;
