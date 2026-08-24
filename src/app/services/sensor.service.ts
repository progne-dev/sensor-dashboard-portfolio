import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval } from 'rxjs';

// This is the shape of one sensor reading. Angular apps lean on
// TypeScript interfaces like this constantly — it's not required,
// but it means the compiler catches typos (like sensor.vaule) before
// you ever run the app, instead of finding out at runtime.
export interface SensorReading {
  id: string;
  name: string;
  unit: string;
  value: number;
  normalMin: number;
  normalMax: number;
}

// @Injectable marks this class as something Angular can hand out to
// any component that asks for it — this is "dependency injection."
// providedIn: 'root' means one single shared instance exists for the
// whole app, not a new copy per component. That matters here because
// every sensor card needs to see the SAME live data, not its own
// private simulation.
@Injectable({
  providedIn: 'root'
})
export class SensorService {

  // Why a BehaviorSubject and not a plain Observable? A plain
  // Observable only emits to something that's already subscribed at
  // the moment it fires. A BehaviorSubject remembers its most recent
  // value, so a component that starts watching *after* data has
  // already started flowing still immediately gets the current
  // state, not a blank screen until the next tick. For live
  // dashboards, that distinction is the difference between "loads
  // instantly" and "shows nothing for up to 2 seconds on first load."
  private readingsSubject = new BehaviorSubject<SensorReading[]>([
    { id: 'temp',     name: 'Temperature', unit: '°F',  value: 72,  normalMin: 65, normalMax: 80 },
    { id: 'pressure', name: 'Pressure',    unit: 'kPa', value: 101, normalMin: 98, normalMax: 104 },
    { id: 'humidity', name: 'Humidity',    unit: '%',   value: 45,  normalMin: 30, normalMax: 60 }
  ]);

  // Components never get the Subject itself — only this read-only
  // Observable view of it. That's deliberate: a component could call
  // .next() on a Subject to push bad data into the stream directly,
  // bypassing this service entirely. Exposing only the Observable
  // means the service stays the single source of truth for how
  // readings actually change.
  readings$: Observable<SensorReading[]> = this.readingsSubject.asObservable();

  constructor() {
    this.startSimulation();
  }

  private startSimulation(): void {
    // interval(2000) emits a value every 2 seconds, forever, until
    // something unsubscribes. This is the "live feed" — in a real
    // sensor/AI product this would be a WebSocket connection instead,
    // but the pattern components consume it through is identical:
    // they just subscribe to an Observable and don't care whether the
    // values underneath are coming from a timer or a real socket.
    interval(2000).subscribe(() => {
      const current = this.readingsSubject.value;
      const updated = current.map(reading => ({
        ...reading,
        value: this.nextValue(reading)
      }));
      this.readingsSubject.next(updated);
    });
  }

  // A small random walk — each tick nudges the value slightly rather
  // than jumping randomly, which is closer to how a real sensor
  // actually behaves (temperature doesn't teleport). Occasionally
  // lets a value drift out of its normal range on purpose, so the
  // alert state in the UI actually has something to react to.
  private nextValue(reading: SensorReading): number {
    const drift = (Math.random() - 0.5) * (reading.normalMax - reading.normalMin) * 0.15;
    const next = reading.value + drift;
    return Math.round(next * 10) / 10;
  }
}
