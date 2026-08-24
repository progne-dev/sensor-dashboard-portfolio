import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SensorService } from './services/sensor.service';
import { SensorCardComponent } from './components/sensor-card/sensor-card.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SensorCardComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  // Note this is public, not private — the template needs to read
  // it directly.
  constructor(public sensorService: SensorService) {}
}
