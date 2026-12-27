const paths = {
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-3v6m10-6v6M3 11h18M7 15h1m3 0h1m3 0h1M7 18h1m3 0h1',
  whatsapp: 'M3.4 20.7l1.2-4.1a8.7 8.7 0 1 1 3.1 3l-4.3 1.1Zm5-11.9c0 3.3 3.6 6.9 6.8 6.9.8 0 1.4-.7 1.6-1.5l-2.4-1.2-1 1c-1.5-.6-2.8-1.9-3.4-3.4l1-1-1.2-2.4c-.8.2-1.4.8-1.4 1.6Z',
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
  cup: 'M6 3h12l1 5a7 7 0 1 1-14 0l1-5Zm6 13v5m-4 0h8M5 8h14',
  plate: 'M3 13h18a9 9 0 0 0-18 0Zm-1 3h20M11 4h2',
  beer: 'M5 6h12v14H5zM17 8h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M8 10v6m5-6v6M5 6a2 2 0 0 1 2-3c1-2 4-2 5 0 2-1 5-1 5 3',
};
export type IconName = keyof typeof paths;

export function icon(name: IconName, className = ''): string {
  const classes = className ? 'icon ' + className : 'icon';
  return `<svg class="${classes}" aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
