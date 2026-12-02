import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { Navbar } from '../../shared/components/navbar/navbar';

type VoiceState = 'idle' | 'listening' | 'detected' | 'error';

// Declaracion para Web Speech API (no tiene tipos oficiales en TypeScript)
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

@Component({
  selector: 'app-voice-search',
  standalone: true,
  imports: [CommonModule, Navbar],
  templateUrl: './voice-search.html',
  styleUrl: './voice-search.css'
})
export class VoiceSearch implements OnDestroy {
  state       = signal<VoiceState>('idle');
  transcript  = signal('');
  errorMsg    = signal('');
  searchMode  = 'classic';

  private recognition: any = null;

  constructor(private router: Router, private route: ActivatedRoute) {}

  ngOnDestroy(): void {
    this.stopRecognition();
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.searchMode = params['mode'] ?? 'classic';
    });
  }

  get stateLabel(): string {
    switch (this.state()) {
      case 'idle':     return 'Toca para comenzar a escuchar';
      case 'listening': return 'Escuchando...';
      case 'detected': return 'Texto detectado';
      case 'error':    return this.errorMsg();
      default:         return '';
    }
  }

  toggleListening(): void {
    if (this.state() === 'listening') {
      this.stopRecognition();
      this.state.set('idle');
    } else {
      this.startRecognition();
    }
  }

  confirmSearch(): void {
    const query = this.transcript().trim();
    if (!query) return;
    this.router.navigate(['/results'], {
      queryParams: { q: query, mode: this.searchMode }
    });
  }

  reset(): void {
    this.stopRecognition();
    this.state.set('idle');
    this.transcript.set('');
    this.errorMsg.set('');
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  private startRecognition(): void {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      this.state.set('error');
      this.errorMsg.set('Tu navegador no soporta reconocimiento de voz. Prueba con Chrome.');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'es-ES';
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;

    this.state.set('listening');
    this.transcript.set('');

    this.recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1];
      const text   = result[0].transcript;
      this.transcript.set(text);
      if (result.isFinal) {
        this.state.set('detected');
      }
    };

    this.recognition.onerror = (event: any) => {
      this.state.set('error');
      switch (event.error) {
        case 'no-speech':
          this.errorMsg.set('No se detectó voz. Intenta de nuevo.');
          break;
        case 'not-allowed':
        case 'permission-denied':
          this.errorMsg.set('Permiso de micrófono denegado. Habilítalo en tu navegador.');
          break;
        case 'audio-capture':
          this.errorMsg.set('No se encontró micrófono. Verifica que esté conectado.');
          break;
        case 'network':
          this.errorMsg.set('Error de red. Verifica tu conexión e intenta de nuevo.');
          break;
        case 'aborted':
          // El usuario cancelo, no mostrar error
          this.state.set('idle');
          return;
        case 'service-not-allowed':
          this.errorMsg.set('Reconocimiento de voz no permitido. Usa Chrome o Edge.');
          break;
        default:
          this.errorMsg.set(`Error al escuchar (${event.error}). Intenta de nuevo.`);
      }
    };

    this.recognition.onend = () => {
      if (this.state() === 'listening') {
        this.state.set('idle');
      }
    };

    this.recognition.start();
  }

  private stopRecognition(): void {
    if (this.recognition) {
      this.recognition.stop();
      this.recognition = null;
    }
  }
}
