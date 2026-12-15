import { Component, computed, inject } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { CONTRIBUTION_STATS } from '../../data/contributions';
import { formatNumber, type Lang } from '../../data/format';
import { OS_STATS } from '../../data/open-source';
import { PROFILE, SOCIALS } from '../../data/site-data';
import { CountUp } from '../../directives/count-up';
import { PointerFx } from '../../directives/pointer-fx';
import { Reveal } from '../../directives/reveal';
import { LiveStats } from '../../services/live-stats';

/** GitHub stars or merged pull requests, whichever is higher: the bigger number says more. */
export function githubStat(stars: number, mergedPrs: number) {
  return stars >= mergedPrs
    ? { value: stars, labelKey: 'hero.stats.stars' }
    : { value: mergedPrs, labelKey: 'hero.stats.prs' };
}

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  imports: [CountUp, PointerFx, Reveal, TranslocoDirective],
})
export class Hero {
  private readonly live = inject(LiveStats);
  private readonly transloco = inject(TranslocoService);
  private readonly lang = this.transloco.getActiveLang() as Lang;

  // With <base href="/"> fragment-only hrefs would resolve to the Italian home.
  protected readonly base = this.lang === 'en' ? '/en/' : '/';
  protected readonly socials = SOCIALS.filter(
    (s) => s.label === 'github' || s.label === 'linkedin',
  );
  // Generated at build time by scripts/build-cv.mjs.
  protected readonly cvUrl = `/simone-nigro-cv-${this.lang}.pdf`;
  protected readonly stats = computed(() => {
    const github = githubStat(this.live.githubStars(), CONTRIBUTION_STATS.mergedPullRequests);
    return [
      this.stat(this.live.downloads(), '', 'hero.stats.downloads'),
      this.stat(github.value, '+', github.labelKey),
      this.stat(OS_STATS.packages, '', 'hero.stats.packages'),
      this.stat(new Date().getFullYear() - PROFILE.developerSinceYear, '', 'hero.stats.years'),
    ];
  });

  private stat(value: number, suffix: string, labelKey: string) {
    return { value, suffix, labelKey, valueFmt: formatNumber(value, this.lang) + suffix };
  }
}
