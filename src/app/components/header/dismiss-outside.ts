import { DOCUMENT, Directive, ElementRef, effect, inject, input, output } from '@angular/core';

/** Leave the header panels by pointer or keyboard, without trapping focus. */
@Directive({ selector: '[appDismissOutside]' })
export class DismissOutside {
  readonly appDismissOutside = input.required<boolean>();
  readonly dismiss = output();
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);

  constructor() {
    effect((onCleanup) => {
      if (!this.appDismissOutside()) {
        return;
      }
      const outside = (event: Event): void => {
        if (!event.composedPath().includes(this.element)) {
          this.dismiss.emit();
        }
      };
      const escape = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') {
          this.dismiss.emit();
          this.element.querySelector<HTMLButtonElement>('button[aria-expanded]')?.focus();
        }
      };
      this.doc.addEventListener('keydown', escape);
      this.doc.addEventListener('pointerdown', outside);
      this.doc.addEventListener('focusin', outside);
      onCleanup(() => {
        this.doc.removeEventListener('keydown', escape);
        this.doc.removeEventListener('pointerdown', outside);
        this.doc.removeEventListener('focusin', outside);
      });
    });
  }
}
