import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MundosComponent } from './mundos.component';

describe('MundosComponent', () => {
  let component: MundosComponent;
  let fixture: ComponentFixture<MundosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MundosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MundosComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
