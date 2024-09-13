import { Directive, ElementRef, AfterViewInit, HostListener } from '@angular/core';

@Directive({
  selector: '[appFixAspectRatio]',
  standalone: true,
})
export class FixAspectRatioDirective implements AfterViewInit {
  private readonly MOBILE_ASPECT_RATIO = 0.65; // mobile aspect ratio

  constructor(private el: ElementRef) {}

  ngAfterViewInit() {
    this.setAspectRatio();
  }

  timeout: any;
  @HostListener('window:resize', [])
  onWindowResize() {
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.setAspectRatio();
    }, 50);
  }

  private setAspectRatio() {
    const width = this.el.nativeElement.offsetWidth;
    const height = this.el.nativeElement.offsetHeight;
    const aspectRatio = width / height;
    localStorage.setItem('aspectRatio', aspectRatio.toFixed(2));
    localStorage.setItem('orientation', aspectRatio > this.MOBILE_ASPECT_RATIO ? 'desktop' : 'mobile');
    // console.log(aspectRatio, this.MOBILE_ASPECT_RATIO, aspectRatio >= this.MOBILE_ASPECT_RATIO && width > 500);
    // if (aspectRatio >= this.MOBILE_ASPECT_RATIO && width > 500) {
    //   this.el.nativeElement.style.aspectRatio = `0.6`;
    //   this.el.nativeElement.style.margin = `auto`;
    // } else {
    //   this.el.nativeElement.style.aspectRatio = `auto`;
    //   this.el.nativeElement.style.margin = `auto`;
    // }
  }
}
