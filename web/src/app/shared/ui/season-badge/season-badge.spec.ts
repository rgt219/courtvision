import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SeasonBadge } from './season-badge';

describe('SeasonBadge', () => {
  let component: SeasonBadge;
  let fixture: ComponentFixture<SeasonBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeasonBadge],
    }).compileComponents();

    fixture = TestBed.createComponent(SeasonBadge);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
