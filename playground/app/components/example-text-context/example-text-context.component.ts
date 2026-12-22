import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, inject } from '@angular/core';

import { MatButton } from '@angular/material/button';
import { MatDialog, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';

import { FsChipSelectTriggerDirective } from '../../../../src/app/components/chip-select/chip-select-trigger.directive';
import { FsChipSelectComponent } from '../../../../src/app/components/chip-select/chip-select.component';
import { FsChipComponent } from '../../../../src/app/components/chip/chip.component';
import { FsChipsComponent } from '../../../../src/app/components/chips/chips.component';
import { FsChipPrefixDirective } from '../../../../src/app/directives/chip-prefix.directive';
import { FsChipSubcontentDirective } from '../../../../src/app/directives/chip-subcontent.directive';


/**
 * The same chips dropped into text of different sizes, weights and spacing. A
 * chip keeps its own text whatever surrounds it, so every column reads the same
 * from top to bottom.
 */
@Component({
  selector: 'example-text-context',
  templateUrl: './example-text-context.component.html',
  styleUrls: ['./example-text-context.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    NgTemplateOutlet,
    MatButton,
    MatDialogContent,
    MatDialogTitle,
    FsChipComponent,
    FsChipPrefixDirective,
    FsChipSelectComponent,
    FsChipSelectTriggerDirective,
    FsChipsComponent,
    FsChipSubcontentDirective,
  ],
})
export class ExampleTextContextComponent {

  public sizes: { name: string; size: any }[] = [
    { name: 'Large', size: 'large' },
    { name: 'No size', size: null },
    { name: 'Medium', size: 'medium' },
    { name: 'Small', size: 'small' },
    { name: 'Tiny', size: 'tiny' },
    { name: 'Micro', size: 'micro' },
  ];

  // One inherited text style each, and the ones left over together
  public contexts: { name: string; label: string }[] = [
    { name: 'italic', label: 'Italic' },
    { name: 'uppercase', label: 'Uppercase' },
    { name: 'spaced', label: 'Letter spaced' },
    { name: 'tall', label: 'Tall line height' },
    { name: 'other', label: 'Centered, indented, shadowed, word spaced, small caps' },
  ];

  private _dialog = inject(MatDialog);

  public openDialog(template: TemplateRef<void>): void {
    this._dialog.open(template, { width: '900px', maxWidth: '95vw' });
  }

}
