import { NgClass, NgStyle, NgTemplateOutlet } from '@angular/common';
import { AfterContentInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ContentChild, ContentChildren, EventEmitter, HostBinding, Input, OnDestroy, Output, QueryList, TemplateRef, ViewChild, inject } from '@angular/core';

import { MatIcon } from '@angular/material/icon';

import { Observable, Subject, merge } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { FsChipPrefixDirective } from '../../directives/chip-prefix.directive';
import { FsChipSubcontentDirective } from '../../directives/chip-subcontent.directive';
import { FsChipSuffixDirective } from '../../directives/chip-suffix.directive';
import { FsChipPrefixComponent } from '../chip-prefix/chip-prefix.component';
import { FsChipSuffixComponent } from '../chip-suffix/chip-suffix.component';


@Component({
  selector: 'fs-chip',
  templateUrl: './chip.component.html',
  styleUrls: ['./chip.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    FsChipPrefixComponent,
    NgTemplateOutlet,
    MatIcon,
    NgStyle,
    FsChipSuffixComponent,
    NgClass,
  ],
})
export class FsChipComponent
implements AfterContentInit, OnDestroy {

  @ViewChild(TemplateRef, { static: true }) 
  public templateRef: TemplateRef<void>;

  // Initialized so the template can read `.length` and iterate before the first
  // content query refresh. The chip renders its own `<ng-template>`, and change
  // detection can reach that view before the declaring view has assigned these
  // queries — Angular skips `refreshContentQueries` when it traverses a view in
  // targeted mode. Angular replaces both instances on the first refresh.
  @ContentChildren(FsChipSuffixDirective)
  public chipSuffixes: QueryList<FsChipSuffixDirective> = new QueryList();

  @ContentChildren(FsChipPrefixDirective)
  public chipPrefixes: QueryList<FsChipPrefixDirective> = new QueryList();

  @ContentChild(FsChipSubcontentDirective, { read: TemplateRef })
  public chipSubcontentTemplateRef: TemplateRef<void>;

  @Input() 
  public selectable = false;

  @Input()
  public removable = true;

  @Input() 
  public value: any;

  @Input() 
  public maxWidth: string;

  @Input() 
  public width: string;

  @Input() public backgroundColor;

  @Input() public borderColor;

  @Input() public color;

  /**
   * "none" keeps every chip behaviour — removing, prefixes, suffixes, image,
   * subcontent — but drops the chip's own decoration, so the content reads as
   * plain inline text. `outlined` stays independent of this.
   */
  @Input() public shape: 'round' | 'square' | 'none' = 'round';

  @Input() public outlined: boolean;

  /**
   * Lets the content run onto as many lines as it needs instead of being cut to
   * one. A chip whose width is decided by what surrounds it -- a list row, an
   * autocomplete option -- has no business hiding half of a value; a chip in a
   * fixed-width field does. Covers the subcontent line as well as the content.
   */
  @Input() public wrap: boolean;

  @Input() public outlineDash: boolean;

  @Input() public icon: string;
  
  @Input() public image: string;
  
  @Input() public selected: boolean;

  @HostBinding('class.disabled')
  @Input() public disabled: boolean;

  @Input() public padding: string;

  /**
   * Overrides the colour worked out from the background. Rarely needed -- the
   * chip derives its own -- and it no longer gets overwritten when the
   * background changes, so a value passed here stands.
   */
  @Input() public contrastColor: string;

  @Input() public size: 'small' | 'tiny' | 'micro' | 'large' | 'medium' = 'medium';

  @Output() public selectedToggled = new EventEmitter();
  @Output() public removed = new EventEmitter();
  @Output() public click = new EventEmitter();

  public hasChips: boolean;
  public defaultBackgroundColor = '#e7e7e7';

  private _destroy$ = new Subject();
  private _cdRef = inject(ChangeDetectorRef);

  // Memo for the colour derived from the background, keyed by the background it
  // was derived from. chipColor is read from five bindings and re-read on every
  // change-detection pass, and deriving it means parsing a hex string.
  private _derivedColor: string = null;
  private _derivedColorFor: string;
  private _derivedLight = false;

  // Only here for its `changes` stream, which a single ContentChild does not have.
  // Comparing chipSubcontentTemplateRef by reference on every check would be unsafe:
  // a content query can read as unset on a targeted-mode traversal (see the note on
  // chipSuffixes), so the comparison would flip and mark the view on every pass.
  @ContentChildren(FsChipSubcontentDirective)
  private _chipSubcontents: QueryList<FsChipSubcontentDirective> = new QueryList();

  /**
   * A content query result changing does not mark an OnPush view dirty by itself,
   * so a prefix or suffix added or removed after the first render would not be
   * painted until something else happened to check this view. This only ever calls
   * markForCheck, so nothing that renders today renders differently — it adds
   * repaints that were previously missed.
   */
  public ngAfterContentInit(): void {
    merge(
      this.chipSuffixes.changes,
      this.chipPrefixes.changes,
      this._chipSubcontents.changes,
    )
      .pipe(
        takeUntil(this._destroy$),
      )
      .subscribe(() => {
        this._cdRef.markForCheck();
      });
  }

  /**
   * An explicit backgroundColor always wins. Otherwise both `outlined` and
   * shape="none" mean the chip carries no fill of its own.
   */
  public get chipBackgroundColor(): string {
    if (this.backgroundColor) {
      return this.backgroundColor;
    }

    return this.outlined || this.shape === 'none' ?
      undefined :
      this.defaultBackgroundColor;
  }

  public clicked(event: MouseEvent) {
    if (this.disabled) {
      event.stopImmediatePropagation();
      event.stopPropagation();

      return;
    }

    // The `click` output collides with the native click event name, so when a
    // consumer binds `(click)` on the chip it would otherwise fire twice (once via
    // this emit, once via native bubbling). Stop the native event so the `click`
    // output is the single source of truth — but only when it's actually observed.
    // When nothing listens to `(click)` (e.g. fs-autocomplete-chips, which relies
    // on the click bubbling to its own wrapping handler), the native event must be
    // left to propagate.
    if (this.click.observed) {
      event.stopPropagation();
    }

    if (this.selectable) {
      this.selected = !this.selected;
      this.selectedToggled.emit({ value: this.value, selected: this.selected });
    }

    this.click.emit(event);
  }

  public select() {
    this.selected = true;
    this._cdRef.markForCheck();
  }

  public unselect() {
    this.selected = false;
    this._cdRef.markForCheck();
  }

  public get destroy$(): Observable<any> {
    return this._destroy$.asObservable();
  }

  /**
   * The single source of the chip's foreground, read by the content, the icon,
   * the prefixes and the suffixes alike. An explicit `color` wins, then an
   * explicit `contrastColor`; failing both, the fill dictates what reads on it.
   *
   * Null rather than a default when the chip has no fill -- shape="none" with no
   * background, or an outlined chip left unfilled. There is nothing to contrast
   * against there, so any colour the chip picked would be arbitrary; leaving it
   * unset writes no style.color and the application's own text colour shows
   * through, which is what plain inline text should look like.
   */
  public get chipColor(): string {
    return this.color || this.contrastColor || this._backgroundContrast();
  }

  /**
   * A pale fill whose ink the chip worked out itself: the chips a dark page
   * redraws (chip.component.scss) as a deep tint of the ink with the pale fill
   * as its text, so a status chip reads as the same colour on both pages rather
   * than a light patch on a dark one. A host's own `color` or `contrastColor`
   * is a deliberate pairing, so the chip leaves those alone.
   */
  public get lightFill(): boolean {
    return !this.color && !this.contrastColor && !!this._backgroundContrast() && this._derivedLight;
  }

  public actionClick(action, event: MouseEvent) {
    if(action.click) {
      action.click(event);
    }
  }

  public chipSuffixClick(chipSuffix: FsChipSuffixDirective, event: MouseEvent, value: any) {
    if(chipSuffix.click.observed) {
      event.stopImmediatePropagation();
      event.stopPropagation();
      chipSuffix.click.emit({ event, data: value ?? chipSuffix.data });
    }
  }

  public chipPrefixClick(chipPrefix: FsChipPrefixDirective, event: MouseEvent, value: any) {
    if(chipPrefix.click.observed) {
      event.stopImmediatePropagation();
      event.stopPropagation();
      chipPrefix.click.emit({ event, data: value ?? chipPrefix.data });
    }
  }

  public ngOnDestroy() {
    this._destroy$.next(null);
    this._destroy$.complete();
  }

  public remove(event: MouseEvent) {
    event.stopImmediatePropagation();
    event.stopPropagation();
    this.removed.next(event);
  }

  /**
   * Derives the foreground from the fill the chip actually paints rather than
   * from the `backgroundColor` input: `outlined` and shape="none" both suppress
   * the default fill, and contrasting a fill that never appears yields a colour
   * unrelated to anything on screen. Returns null when nothing is painted.
   */
  private _backgroundContrast(): string {
    const background = this.chipBackgroundColor ?? null;

    if (background !== this._derivedColorFor) {
      this._derivedColorFor = background;
      this._derivedColor = null;
      this._derivedLight = false;

      if (background && background !== 'transparent') {
        const rgb = this._parseColor(background);

        if (rgb) {
          // Light backgrounds get a very dark shade of their own hue so the text
          // reads as part of the chip's colour rather than a flat grey; dark
          // backgrounds fall back to white for legibility.
          this._derivedLight = this._isLight(rgb);
          this._derivedColor = this._derivedLight ? this._darken(rgb) : '#fff';
        }
      }
    }

    return this._derivedColor;
  }

  private _isLight([r, g, b]: number[]): boolean {
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;

    return yiq >= 200;
  }

  /**
   * A very dark version of the given colour: same hue and saturation, lightness
   * pinned low. Greys stay grey (close to the default text colour).
   */
  private _darken([r, g, b]: number[]): string {
    const { h, s } = this._rgbToHsl(r, g, b);

    return `hsl(${h}, ${s}%, 22%)`;
  }

  /**
   * Parses #rgb, #rrggbb, rgb() and rgba() into [r, g, b]. Returns null for
   * anything else (named colours, gradients, css variables).
   */
  private _parseColor(color: string): number[] | null {
    const value = String(color).trim();

    const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      let digits = hex[1];
      if (digits.length === 3) {
        digits = digits.split('').map((d) => d + d).join('');
      }

      return [0, 2, 4].map((i) => parseInt(digits.substr(i, 2), 16));
    }

    const rgb = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgb) {
      return [rgb[1], rgb[2], rgb[3]].map(Number);
    }

    return null;
  }

  private _rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;

    if (d === 0) {
      return { h: 0, s: 0, l: Math.round(l * 100) };
    }

    const s = d / (1 - Math.abs(2 * l - 1));
    let h: number;
    switch (max) {
      case r:
        h = ((g - b) / d) % 6;
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }

    h = Math.round(h * 60);
    if (h < 0) {
      h += 360;
    }

    return { h, s: Math.round(s * 100), l: Math.round(l * 100) };
  }
}
