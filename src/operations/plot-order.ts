import { Refusal } from './refusal.ts';

// The cards of the plot stand in the order of the story, which only the author's hand can keep.
export class PlotOrder extends Refusal {
  constructor() {
    super('The cards of the Plot stand in the order of the story, so this section can only be ordered by hand');
    this.name = 'PlotOrder';
  }
}
