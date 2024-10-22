import { Component, OnInit } from '@angular/core';

interface Dot {
  initial: boolean;
  image: string;
  currentPosition: { x: number; y: number; i: number };
  path: { x: number; y: number; i: number }[];
  currentIndex: number;
}

@Component({
  selector: 'pr-village-animation',
  standalone: true,
  imports: [],
  templateUrl: './village-animation.component.html',
  styleUrl: './village-animation.component.scss',
})
export class VillageAnimationComponent implements OnInit {
  dots: Dot[] = [];

  ngOnInit(): void {
    // Initialize dots with paths
    this.dots = [
      {
        initial: true,
        image: '1',
        currentPosition: { x: 245, y: 443, i: 1 },
        path: [
          { x: 245, y: 443, i: 1 },
          { x: 206, y: 468, i: 1 },
          { x: 260, y: 502, i: 2 },
          { x: 334, y: 468, i: 3 },
          { x: 388, y: 498, i: 2 },
          { x: 444, y: 500, i: 3 },
          { x: 516, y: 458, i: 3 },
          { x: 566, y: 445, i: 3 },
          { x: 627, y: 477, i: 2 },
          { x: 580, y: 502, i: 1 },
          { x: 508, y: 539, i: 1 },
        ],
        currentIndex: 0,
      },
      {
        initial: true,
        image: '2',
        currentPosition: { x: 422, y: 389, i: 1 },
        path: [
          { x: 422, y: 389, i: 1 },
          { x: 377, y: 419, i: 1 },
          { x: 304, y: 378, i: 4 },
          { x: 232, y: 396, i: 1 },
          { x: 170, y: 432, i: 1 },
          { x: 127, y: 472, i: 1 },
          { x: 118, y: 539, i: 2 },
          { x: 114, y: 590, i: 2 },
          { x: 127, y: 627, i: 2 },
          { x: 196, y: 609, i: 3 },
        ],
        currentIndex: 0,
      },
      {
        initial: true,
        image: '1',
        currentPosition: { x: 257, y: 787, i: 1 },
        path: [
          { x: 257, y: 787, i: 1 },
          { x: 204, y: 827, i: 1 },
          { x: 104, y: 765, i: 4 },
          { x: 112, y: 688, i: 3 },
          { x: 166, y: 688, i: 2 },
          { x: 163, y: 626, i: 4 },
          { x: 189, y: 601, i: 3 },
        ],
        currentIndex: 0,
      },
      {
        initial: true,
        image: '1',
        currentPosition: { x: 600, y: 411, i: 1 },
        path: [
          { x: 600, y: 411, i: 1 },
          { x: 563, y: 451, i: 1 },
          { x: 636, y: 483, i: 2 },
          { x: 700, y: 443, i: 3 },
          { x: 773, y: 404, i: 3 },
          { x: 854, y: 445, i: 2 },
          { x: 912, y: 477, i: 2 },
          { x: 912, y: 547, i: 1 },
          { x: 906, y: 616, i: 1 },
          { x: 812, y: 575, i: 4 },
          { x: 751, y: 543, i: 4 },
          { x: 683, y: 586, i: 1 },
          { x: 619, y: 620, i: 1 },
        ],
        currentIndex: 0,
      },
      {
        initial: true,
        image: '2',
        currentPosition: { x: 455, y: 667, i: 1 },
        path: [
          { x: 455, y: 667, i: 1 },
          { x: 416, y: 725, i: 1 },
          { x: 478, y: 760, i: 2 },
          { x: 539, y: 797, i: 2 },
          { x: 486, y: 847, i: 1 },
          { x: 411, y: 891, i: 1 },
          { x: 361, y: 925, i: 1 },
          { x: 429, y: 971, i: 2 },
          { x: 489, y: 988, i: 2 },
          { x: 551, y: 952, i: 3 },
        ],
        currentIndex: 0,
      },
      {
        initial: true,
        image: '2',
        currentPosition: { x: 865, y: 785, i: 1 },
        path: [
          { x: 865, y: 785, i: 1 },
          { x: 846, y: 836, i: 1 },
          { x: 760, y: 889, i: 1 },
          { x: 704, y: 954, i: 1 },
          { x: 627, y: 1002, i: 1 },
          { x: 563, y: 1034, i: 1 },
          { x: 509, y: 997, i: 4 },
          { x: 541, y: 936, i: 3 },
        ],
        currentIndex: 0,
      },
      {
        initial: true,
        image: '2',
        currentPosition: { x: 523, y: 623, i: 1 },
        path: [
          { x: 523, y: 623, i: 1 },
          { x: 455, y: 667, i: 1 },
          { x: 405, y: 716, i: 1 },
          { x: 325, y: 676, i: 4 },
          { x: 276, y: 648, i: 4 },
          { x: 274, y: 585, i: 3 },
          { x: 255, y: 558, i: 3 },
          { x: 260, y: 501, i: 4 },
          { x: 206, y: 469, i: 4 },
          { x: 244, y: 442, i: 3 },
        ],
        currentIndex: 0,
      },
      {
        initial: true,
        image: '2',
        currentPosition: { x: 569, y: 938, i: 1 },
        path: [
          { x: 569, y: 938, i: 1 },
          { x: 485, y: 995, i: 1 },
          { x: 437, y: 956, i: 4 },
          { x: 479, y: 908, i: 3 },
          { x: 515, y: 842, i: 3 },
          { x: 539, y: 785, i: 3 },
          { x: 461, y: 752, i: 4 },
          { x: 404, y: 719, i: 4 },
          { x: 485, y: 649, i: 3 },
        ],
        currentIndex: 0,
      },

      //farmer
      {
        initial: true,
        image: '2',
        currentPosition: { x: 611, y: 839, i: 4 },
        path: [
          { x: 611, y: 839, i: 4 },
          { x: 665, y: 884, i: 2 },
          { x: 665, y: 884, i: 4 },
          { x: 717, y: 914, i: 2 },
          { x: 768, y: 884, i: 3 },
          { x: 768, y: 884, i: 4 },
          { x: 834, y: 839, i: 3 },
          { x: 834, y: 839, i: 4 },
          { x: 843, y: 820, i: 4 },
          { x: 792, y: 785, i: 4 },
        ],
        currentIndex: 0,
      },
    ];

    // Start moving the dots along their respective paths
    this.dots.forEach((dot) => {
      this.moveDotAlongPath(dot);
    });
  }

  moveDotAlongPath(dot: Dot): void {
    if (dot.currentIndex < dot.path.length) {
      // Update the current position of the dot
      dot.currentPosition = dot.path[dot.currentIndex];

      // Increment the index to move to the next point
      dot.currentIndex++;

      // Move the dot after a delay to allow smooth transition
      setTimeout(
        () => {
          this.moveDotAlongPath(dot);
        },
        dot.initial ? 0 : 3000
      );
      dot.initial = false;
    } else {
      dot.path = dot.path.reverse();
      for (let i = dot.path.length - 1; i > 0; i--) {
        switch (dot.path[i - 1].i) {
          case 1:
            dot.path[i].i = 3;
            break;
          case 2:
            dot.path[i].i = 4;
            break;
          case 3:
            dot.path[i].i = 1;
            break;
          case 4:
            dot.path[i].i = 2;
            break;
        }
      }
      dot.currentPosition = dot.path[0];
      dot.currentIndex = 0;
      this.moveDotAlongPath(dot);
    }
  }

  // Handle click event to log coordinates
  onSvgClick(event: MouseEvent): void {
    const svg = (event.target as SVGElement).closest('svg');
    if (svg) {
      const point = svg.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      const svgPoint = point.matrixTransform(svg.getScreenCTM()?.inverse());

      console.log(`{ x: ${svgPoint.x.toFixed(0)}, y: ${svgPoint.y.toFixed(0)}, i: 1 },`);
    }
  }
}
