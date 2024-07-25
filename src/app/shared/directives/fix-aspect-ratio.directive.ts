import { Directive, ElementRef, AfterViewInit } from '@angular/core';

@Directive({
  selector: '[appFixAspectRatio]',
  standalone: true,
})
export class FixAspectRatioDirective implements AfterViewInit {
  private readonly MOBILE_ASPECT_RATIO = 0.5; // mobile aspect ratio

  constructor(private el: ElementRef) {}

  ngAfterViewInit() {
    this.setAspectRatio();
    window.addEventListener('resize', this.setAspectRatio.bind(this));
  }

  private setAspectRatio() {
    const width = this.el.nativeElement.offsetWidth;
    const height = this.el.nativeElement.offsetHeight;
    const aspectRatio = width / height;

    console.log(aspectRatio);
    if (aspectRatio > this.MOBILE_ASPECT_RATIO) {
      this.el.nativeElement.style.aspectRatio = `1/2`;
      this.el.nativeElement.style.margin = `auto`;
    } else {
      this.el.nativeElement.style.aspectRatio = `auto`;
      this.el.nativeElement.style.margin = `auto`;
    }
  }
}
