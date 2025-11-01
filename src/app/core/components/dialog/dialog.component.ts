import { Component, signal, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogConfig, DialogType, DialogTypeMapEntry } from './dialog.model';
import { DIALOG_TYPE_MAP, DIALOG_THEME, DIALOG_DEFAULTS } from './dialog.constants';

@Component({
  selector: 'app-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.scss'
})
export class DialogComponent implements OnInit {
  config = input.required<DialogConfig>();
  confirm = output<void>();
  cancel = output<void>();

  isVisible = signal(true);
  theme = signal(DIALOG_THEME);
  accentColor = signal('');
  icon = signal('');

  ngOnInit(): void {
    this.setTheme();
    this.resolveAccent();
    this.resolveIcon();
  }

  private setTheme(): void {
    this.theme.set({
      backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--color-card').trim(),
      textColor: getComputedStyle(document.documentElement).getPropertyValue('--color-text').trim(),
      confirmColor: getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim(),
      cancelColor: DIALOG_THEME.cancelColor
    });
  }

  private resolveAccent(): void {
    const type = this.config().type ?? DialogType.INFO;
    const entry: DialogTypeMapEntry = DIALOG_TYPE_MAP[type];
    const color =
      entry.confirmColorVar
        ? getComputedStyle(document.documentElement).getPropertyValue(entry.confirmColorVar).trim()
        : this.theme().confirmColor;
    this.accentColor.set(color);
  }

  private resolveIcon(): void {
    const type = this.config().type ?? DialogType.INFO;
    const icons = {
      [DialogType.SUCCESS]: '✅',
      [DialogType.ERROR]: '❌',
      [DialogType.WARNING]: '⚠️',
      [DialogType.QUESTION]: '❓',
      [DialogType.INFO]: 'ℹ️'
    };
    this.icon.set(icons[type]);
  }

  onConfirm(): void {
    this.confirm.emit();
    this.close();
  }

  onCancel(): void {
    this.cancel.emit();
    this.close();
  }

  close(): void {
    this.isVisible.set(false);
  }

  get confirmText(): string {
    return this.config().confirmButtonText ?? DIALOG_DEFAULTS.confirmButtonText;
  }

  get cancelText(): string {
    return this.config().cancelButtonText ?? DIALOG_DEFAULTS.cancelButtonText;
  }

  get showCancel(): boolean {
    return this.config().showCancelButton ?? DIALOG_DEFAULTS.showCancelButton;
  }
}
