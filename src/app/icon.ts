import { ChangeDetectionStrategy, Component, input } from '@angular/core';

const paths = {
  glass: 'M3 3h18l-9 10L3 3Zm9 10v7m-4 1h8M6.5 7h11',
  sofa: 'M4 12V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M5 18v2m14-2v2M4 11a2 2 0 0 1 2 2v1h12v-1a2 2 0 1 1 4 0v5H2v-5a2 2 0 0 1 2-2Z',
  music: 'M9 17V6l11-3v12M9 9l11-3M9 17c0 1.6-1.4 3-3.2 3S3 19.1 3 17.8s1.6-2.8 3.4-2.8c1.5 0 2.6.7 2.6 2Zm11-2c0 1.6-1.4 3-3.2 3S14 17.1 14 15.8s1.6-2.8 3.4-2.8c1.5 0 2.6.7 2.6 2Z',
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-4.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  diagonal: 'M5 19 19 5M7 5h12v12',
  down: 'M12 3v15m-6-6 6 6 6-6',
  menu: 'M3 7h18M7 12h14M3 17h18',
  close: 'M5 5l14 14M19 5 5 19',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5v5l3.5 2.5',
  star: 'm12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z',
  cup: 'M6 3h12l1 5a7 7 0 1 1-14 0l1-5Zm6 13v5m-4 0h8M5 8h14',
  plate: 'M3 13h18a9 9 0 0 0-18 0Zm-1 3h20M11 4h2',
  beer: 'M5 6h12v14H5zM17 8h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M8 10v6m5-6v6M5 6a2 2 0 0 1 2-3c1-2 4-2 5 0 2-1 5-1 5 3',
};
export type IconName = keyof typeof paths;

@Component({
  selector: 'p-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="paths[name()]"/></svg>`,
  styles: ':host, svg { display: inline-block; width: 1em; height: 1em; flex: none; }',
})
export class Icon {
  readonly name = input.required<IconName>();
  protected readonly paths = paths;
}
