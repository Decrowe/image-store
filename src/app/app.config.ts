import { ApplicationConfig, InjectionToken, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { ObservableStore } from '../observable-store/observable-store';
import { routes } from './app.routes';
import { ImageSource } from './image-source';

export const IMAGE_STORE = new InjectionToken<ObservableStore<string, ImageSource>>('ImageStore');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    {
      provide: IMAGE_STORE,
      useClass: ObservableStore<string, ImageSource>
    }
  ]
};
