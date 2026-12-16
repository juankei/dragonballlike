import { Component, input, output } from '@angular/core';

/** Ventanita modal con estilo pixel: título, mensaje (contenido) y un botón. */
@Component({
  selector: 'app-aviso',
  template: `
    <div class="aviso" role="dialog" aria-modal="true" [attr.aria-label]="titulo()">
      <h3>{{ titulo() }}</h3>
      <p><ng-content /></p>
      <button type="button" (click)="cerrar.emit()">{{ boton() }}</button>
    </div>
  `,
  styleUrl: './aviso.component.scss',
  host: { '(document:keydown.escape)': 'cerrar.emit()' },
})
export class AvisoComponent {
  readonly titulo = input.required<string>();
  readonly boton = input('ACEPTAR');
  readonly cerrar = output<void>();
}
