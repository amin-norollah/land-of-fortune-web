import { Directive, ElementRef, AfterViewInit, HostListener } from '@angular/core';

@Directive({
  selector: '[appFixAspectRatio]',
  standalone: true,
})
export class FixAspectRatioDirective implements AfterViewInit {
  private readonly MOBILE_ASPECT_RATIO = 0.5; // mobile aspect ratio

  constructor(private el: ElementRef) {}

  ngAfterViewInit() {
    this.setAspectRatio();
  }

  timeout:any;
  @HostListener('window:resize', [])
  onWindowResize() {
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.setAspectRatio();
    }, 1000);
  }

  private setAspectRatio() {
    const width = this.el.nativeElement.offsetWidth;
    const height = this.el.nativeElement.offsetHeight;
    const aspectRatio = width / height;

    console.log("ddd", aspectRatio);

    if (aspectRatio >= this.MOBILE_ASPECT_RATIO) {
      this.el.nativeElement.style.aspectRatio = `1/2`;
      this.el.nativeElement.style.margin = `auto`;
    } else {
      this.el.nativeElement.style.aspectRatio = `auto`;
      this.el.nativeElement.style.margin = `auto`;
    }
  }
}
