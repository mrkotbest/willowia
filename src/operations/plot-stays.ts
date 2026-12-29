import { Refusal } from './refusal.ts';

// The stages of links begin at the cards of the plot, and would lose their beginning with it.
export class PlotStays extends Refusal {
  constructor() {
    super('Links change at the events of the Plot, so this section cannot be deleted. It can be renamed');
    this.name = 'PlotStays';
  }
}
