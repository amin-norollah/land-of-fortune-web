import { trigger, style, animate, transition } from '@angular/animations';

export const fadeAnimation = trigger('fadeAnimation', [
  transition(':enter', [style({ opacity: 0 }), animate('500ms', style({ opacity: 1 }))]),
  transition(':leave', [animate('500ms', style({ opacity: 0 }))]),
]);

export const fadeWithDelayAnimation = trigger('fadeWithDelayAnimation', [
  transition(':enter', [style({ opacity: 0 }), animate('1000ms 1000ms', style({ opacity: 1 }))]),
  transition(':leave', [animate('500ms', style({ opacity: 0 }))]),
]);
