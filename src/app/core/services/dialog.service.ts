import { Injectable } from '@angular/core';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { DialogConfig, DialogType } from '../components/dialog/dialog.model';
import { DIALOG_DEFAULTS, DIALOG_TYPE_MAP } from '../components/dialog/dialog.constants';


@Injectable({
  providedIn: 'root'
})
export class DialogService {
  private getThemeColors() {
    // Lee los colores actuales del tema activo (light / dark)
    return {
      background: getComputedStyle(document.documentElement).getPropertyValue('--color-card').trim(),
      text: getComputedStyle(document.documentElement).getPropertyValue('--color-text').trim(),
      confirm: getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim(),
      cancel: '#6c757d'
    };
  }

  async open(config: DialogConfig): Promise<boolean> {
    const { icon, timer, confirmColorVar } = DIALOG_TYPE_MAP[config.type ?? DialogType.INFO];
    const theme = this.getThemeColors();

    const result = await Swal.fire({
      title: config.title,
      text: config.text ?? '',
      icon: icon as SweetAlertIcon,
      showCancelButton: config.showCancelButton ?? DIALOG_DEFAULTS.showCancelButton,
      confirmButtonText: config.confirmButtonText ?? DIALOG_DEFAULTS.confirmButtonText,
      cancelButtonText: config.cancelButtonText ?? DIALOG_DEFAULTS.cancelButtonText,
      background: theme.background,
      color: theme.text,
      confirmButtonColor: confirmColorVar
        ? getComputedStyle(document.documentElement).getPropertyValue(confirmColorVar).trim()
        : theme.confirm,
      cancelButtonColor: theme.cancel,
      timer: config.timer ?? timer,
      timerProgressBar: !!config.timer,
      allowOutsideClick: false,
      customClass: {
        popup: 'nter-dialog-popup',
        confirmButton: 'nter-dialog-confirm',
        cancelButton: 'nter-dialog-cancel'
      }
    });

    return result.isConfirmed;
  }

  async success(title: string, text?: string): Promise<void> {
    const typeData = DIALOG_TYPE_MAP[DialogType.SUCCESS];
    const theme = this.getThemeColors();

    await Swal.fire({
      title,
      text,
      icon: typeData.icon,
      background: theme.background,
      color: theme.text,
      confirmButtonColor: theme.confirm,
      timer: typeData.timer,
      showConfirmButton: false
    });
  }

  async error(title: string, text?: string): Promise<void> {
    const typeData = DIALOG_TYPE_MAP[DialogType.ERROR];
    const theme = this.getThemeColors();

    await Swal.fire({
      title,
      text,
      icon: typeData.icon,
      background: theme.background,
      color: theme.text,
      confirmButtonColor: theme.confirm,
      timer: typeData.timer
    });
  }
}
