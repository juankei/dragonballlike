import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BatallaComponent } from './batalla.component';

describe('BatallaComponent', () => {
  let component: BatallaComponent;
  let fixture: ComponentFixture<BatallaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BatallaComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(BatallaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
