import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SensorReading } from '../../services/sensor.service';

@Component({
  selector: 'app-sensor-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sensor-card.component.html',
  styleUrl: './sensor-card.component.css'
})
export class SensorCardComponent {
  // @Input is how data flows DOWN from a parent component into a
  // child. The parent (our dashboard) will use this component like
  // <app-sensor-card [reading]="someSensor" /> — that square-bracket
  // binding is what actually passes the value in here. This is the
  // single most common pattern in Angular: break the UI into small
  // components, feed each one exactly the data it needs via @Input,
  // and let it decide how to render that data itself. It's what
  // makes a component reusable — this same card works for
  // temperature, pressure, or humidity without knowing which one
  // it's showing until a real reading is passed in.
  @Input({ required: true }) reading!: SensorReading;

  // Angular templates can call plain methods/getters directly, so
  // derived logic like "is this value currently out of range" lives
  // here instead of being duplicated in the HTML.
  get isAlert(): boolean {
    return this.reading.value < this.reading.normalMin ||
           this.reading.value > this.reading.normalMax;
  }

  // Used to position a small marker along a range bar in the
  // template — clamped so a wildly out-of-range value doesn't push
  // the marker outside the visible bar.
  get percentInRange(): number {
    const { value, normalMin, normalMax } = this.reading;
    const span = normalMax - normalMin;
    const pct = ((value - normalMin) / span) * 100;
    return Math.max(0, Math.min(100, pct));
  }
}
