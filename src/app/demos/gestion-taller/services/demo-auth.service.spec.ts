import { TestBed } from '@angular/core/testing';
import { DEMO_SESSION_KEY, DemoAuthService } from './demo-auth.service';

describe('DemoAuthService', () => {
  beforeEach(() => {
    localStorage.removeItem(DEMO_SESSION_KEY);
  });

  afterEach(() => {
    localStorage.removeItem(DEMO_SESSION_KEY);
    localStorage.removeItem('test-other-key');
  });

  it('only authorizes predefined demo profiles and restores the local selection', () => {
    const service = TestBed.inject(DemoAuthService);
    expect(service.profile()).toBeNull();
    expect(service.authorize('admin')).toBe(true);
    expect(service.profile()?.username).toBe('demo.admin');
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBe('admin');
    const restored = TestBed.runInInjectionContext(() => new DemoAuthService());
    expect(restored.profile()?.role).toBe('Administrador');
    expect(restored.persisted()).toBe(true);
  });

  it('rejects unknown profiles when restoring and removes only its own session on logout', () => {
    localStorage.setItem(DEMO_SESSION_KEY, 'desconocido');
    localStorage.setItem('test-other-key', 'keep');
    const service = TestBed.inject(DemoAuthService);
    expect(service.profile()).toBeNull();
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    expect(service.authorize('employee')).toBe(true);
    expect(service.logout()).toBe(true);
    expect(service.profile()).toBeNull();
    expect(localStorage.getItem(DEMO_SESSION_KEY)).toBeNull();
    expect(localStorage.getItem('test-other-key')).toBe('keep');
  });
});
