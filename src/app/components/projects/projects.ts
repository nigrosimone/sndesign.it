import { Component, computed, inject } from '@angular/core';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { formatNumber, type Lang } from '../../data/format';
import { OS_STATS, PROJECTS } from '../../data/open-source';
import { PointerFx } from '../../directives/pointer-fx';
import { Reveal } from '../../directives/reveal';
import { Scramble } from '../../directives/scramble';
import { LiveStats } from '../../services/live-stats';

// Keep the build's download order even if another library enters the top three.
const covers = new Map([
  ['ng-http-caching', 'ng-http-caching.svg'],
  ['fulmine.js', 'fulmine.js.svg'],
]);

@Component({
  selector: 'app-projects',
  templateUrl: './projects.html',
  imports: [PointerFx, Reveal, Scramble, TranslocoDirective],
})
export class Projects {
  private readonly live = inject(LiveStats);
  private readonly transloco = inject(TranslocoService);
  private readonly lang = this.transloco.getActiveLang() as Lang;

  protected readonly packagesCount = OS_STATS.packages;
  protected readonly downloadsFmt = computed(() => formatNumber(this.live.downloads(), this.lang));
  // A new repo has no translated description yet: fall back to the GitHub one.
  private readonly translation = this.transloco.getTranslation(this.lang);

  protected readonly projects = computed(() => {
    const liveStars = this.live.repoStars();
    const liveDownloads = this.live.packageDownloads();
    return PROJECTS.map((p, index) => {
      const monthlyDownloads = liveDownloads.get(p.name) ?? p.monthlyDownloads;
      return {
        ...p,
        cover: index < 3 ? 'projects/' + (covers.get(p.name) ?? 'code.svg') : null,
        hasDescKey: `projects.desc.${p.name}` in this.translation,
        stars: liveStars.get(p.name) ?? p.stars,
        downloadsFmt: monthlyDownloads ? formatNumber(monthlyDownloads, this.lang) : null,
        registry: p.language === 'PHP' ? 'packagist' : 'npm',
      };
    });
  });
}
