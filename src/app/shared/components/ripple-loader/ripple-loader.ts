import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ripple-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ripple-loader.html',
  styleUrl: './ripple-loader.css'
})
export class RippleLoader {
  @Input() message: string = 'Preparando tu experiencia musical...';
  @Input() showMessage: boolean = true;
}
