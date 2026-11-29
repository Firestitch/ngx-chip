import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckbox } from '@angular/material/checkbox';

import { FsChipComponent } from '../../../../src/app/components/chip/chip.component';
import { FsChipSuffixDirective } from '../../../../src/app/directives/chip-suffix.directive';


/**
 * A playground for how far an icon at a chip's end should sit from the edge.
 *
 * Today fs-chip tucks a trailing icon into the round end (no padding on that
 * side, a 3px margin), so the icon sits about half as far in as the text does on
 * the other side. This page shows that next to two rules that tie the icon side
 * to the text side, "middle" (60% of it) and "even" (all of it), at every size,
 * for icons of different shapes, so the rule can be judged by eye before
 * anything in the package changes. The rules live in this page's styles only.
 */
@Component({
  selector: 'example-icon-balance',
  templateUrl: './example-icon-balance.component.html',
  styleUrls: ['./example-icon-balance.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [
    FormsModule,
    MatButtonToggleModule,
    MatCheckbox,
    FsChipComponent,
    FsChipSuffixDirective,
  ],
})
export class ExampleIconBalanceComponent {

  public filled = false;

  public corner: 'pill' | 'soft' | 'square' = 'pill';

  public sizes: { name: string; size: any }[] = [
    { name: 'large', size: 'large' },
    { name: 'default', size: null },
    { name: 'medium', size: 'medium' },
    { name: 'small', size: 'small' },
    { name: 'tiny', size: 'tiny' },
    { name: 'micro', size: 'micro' },
  ];

  // Icons of different shapes: a circle fills most of its box, a cross less,
  // a caret least, so one distance from the edge reads differently for each
  public trailing: { label: string; icon: string }[] = [
    { label: 'Clients', icon: 'add_circle_outline' },
    { label: 'Status', icon: 'cancel' },
    { label: 'Remove', icon: 'close' },
    { label: 'Saved', icon: 'arrow_drop_down' },
    { label: 'More', icon: 'expand_more' },
  ];

  public variants: { name: string; title: string; note: string }[] = [
    {
      name: 'today',
      title: 'Today',
      note: 'The icon tucked into the end: no padding on that side, a 3px margin.',
    },
    {
      name: 'middle',
      title: 'Middle (Omni\'s filter bar)',
      note: 'The icon side 60% of the text side, so a round icon at a round end looks even.',
    },
    {
      name: 'even',
      title: 'Even',
      note: 'The icon box as far in as the text.',
    },
  ];

}
