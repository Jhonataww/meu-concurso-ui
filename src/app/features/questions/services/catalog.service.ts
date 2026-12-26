import { Injectable } from '@angular/core';
import { DISCIPLINES, TAGS } from './catalog.data';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  readonly disciplines = DISCIPLINES;
  readonly tags = TAGS;
}
