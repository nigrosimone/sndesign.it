import { TestBed } from '@angular/core/testing';
import { provideTranslocoTesting } from '../../testing';
import { Header } from './header';

async function setup() {
  await TestBed.configureTestingModule({
    imports: [Header],
    providers: [provideTranslocoTesting()],
  }).compileComponents();
  const fixture = TestBed.createComponent(Header);
  await fixture.whenStable();
  const header = fixture.nativeElement as HTMLElement;
  const button = header.querySelector<HTMLButtonElement>('.menu-toggle');
  // jsdom does not apply the mobile media query. Make its toggle focusable as on a phone.
  button?.style.setProperty('display', 'grid');
  return {
    fixture,
    button,
    link: header.querySelector<HTMLAnchorElement>('.nav-links a'),
    audio: header.querySelector<HTMLButtonElement>('.audio-fab'),
  };
}

describe('Header', () => {
  it('lets the keyboard reach the section links and returns focus on Escape', async () => {
    const { fixture, button, link } = await setup();
    expect(button?.getAttribute('aria-expanded')).toBe('false');

    button?.click();
    fixture.detectChanges();
    link?.focus();
    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(link);

    link?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('returns focus to the mixer toggle when Escape is pressed on a slider', async () => {
    const { fixture, audio } = await setup();
    audio?.click();
    fixture.detectChanges();
    const header = fixture.nativeElement as HTMLElement;
    const slider = header.querySelector<HTMLInputElement>('.audio-panel input');
    slider?.focus();
    expect(document.activeElement).toBe(slider);
    slider?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(audio?.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(audio);
  });

  it('dismisses the menu when the mixer opens and the mixer when focus leaves it', async () => {
    const { fixture, button, audio } = await setup();
    button?.click();
    fixture.detectChanges();
    audio?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    audio?.click();
    fixture.detectChanges();
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(audio?.getAttribute('aria-expanded')).toBe('true');

    button?.focus();
    fixture.detectChanges();
    expect(audio?.getAttribute('aria-expanded')).toBe('false');
  });
});
