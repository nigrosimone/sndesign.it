import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ScrollSpy } from '../../directives/scroll-spy';
import { AudioMixer } from '../audio-mixer/audio-mixer';
import { DismissOutside } from './dismiss-outside';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.scss',
  imports: [TranslocoDirective, ScrollSpy, AudioMixer, DismissOutside],
})
export class Header {
  private readonly transloco = inject(TranslocoService);
  protected readonly lang = this.transloco.getActiveLang();
  // With <base href="/"> fragment-only hrefs ("#x") would always resolve to the
  // Italian home: they must be prefixed with the current language path.
  protected readonly base = this.lang === 'en' ? '/en/' : '/';
  private readonly doc = inject(DOCUMENT);
  protected readonly menuOpen = signal(false);
  protected readonly sections = [
    { id: 'chi-sono', label: 'nav.about' },
    { id: 'progetti', label: 'nav.projects' },
    { id: 'contributi', label: 'nav.contributions' },
    { id: 'articoli', label: 'nav.articles' },
    { id: 'contatti', label: 'nav.contacts' },
  ];

  // Read by .htaccess: who picks Italian is no longer sent to /en/ for the browser language.
  protected remember(lang: 'it' | 'en'): void {
    this.doc.cookie = `lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
  }
}
