import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Experience } from './experience';

describe('Experience', () => {
  let component: Experience;
  let fixture: ComponentFixture<Experience>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Experience],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Experience);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the shared timeline and preserves confirmed employment periods', () => {
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelectorAll('.career-entry').length).toBe(component.items.length);
    expect(host.textContent).toContain('Febrero 2025');
    expect(host.textContent).toContain('Agosto 2026');
    expect(host.textContent).toContain('Salesforce CRM');
    expect(host.textContent).toContain('RFMSoft.bat');
    expect(host.textContent).toContain('Marzo 2015 – Junio 2015');
    expect(host.textContent).toContain('Técnico informático (prácticas)');
  });
});
