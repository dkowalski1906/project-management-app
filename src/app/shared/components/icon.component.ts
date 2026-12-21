import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      @switch (name) {
        @case ('menu') { <path d="M4 6h16M4 12h16M4 18h16" /> }
        @case ('home') { <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /> }
        @case ('search') { <circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /> }
        @case ('filter') { <path d="M4 5h16l-6 7v6l-4 2v-8z" /> }
        @case ('plus') { <path d="M12 5v14M5 12h14" /> }
        @case ('users') { <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /> }
        @case ('check') { <path d="m5 12 4 4L19 6" /> }
        @case ('clock') { <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /> }
        @case ('close') { <path d="m18 6-12 12M6 6l12 12" /> }
        @case ('arrow-left') { <path d="m15 18-6-6 6-6M9 12h12" /> }
        @case ('sort') { <path d="m8 7 4-4 4 4M12 3v18m-4-4 4 4 4-4" /> }
        @case ('sun') { <circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /> }
        @case ('moon') { <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z" /> }
        @case ('trash') { <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /> }
        @case ('edit') { <path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" /> }
        @case ('folder') { <path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /> }
        @case ('chart') { <path d="M3 3v18h18M8 16v-5m5 5V6m5 10v-8" /> }
        @case ('tag') { <path d="M20 13 11 22 2 13V4h9zM7 8h.01" /> }
        @case ('alert') { <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4-.1zM12 9v4m0 4h.01" /> }
        @case ('send') { <path d="m22 2-7 20-4-9-9-4zM22 2 11 13" /> }
        @case ('message') { <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /> }
        @case ('layout') { <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m0-12h12"/> }
        @case ('refresh') { <path d="M20 7v5h-5M4 17v-5h5m-4-3a7 7 0 0 1 12-2l3 3M4 14l3 3a7 7 0 0 0 12-2" /> }
        @default { <circle cx="12" cy="12" r="9" /> }
      }
    </svg>
  `,
})
export class IconComponent {
  @Input() name = '';
  @Input() size = 20;
}
