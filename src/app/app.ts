import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit, Pipe, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { ObservableStore } from '../observable-store/observable-store';
import { IMAGE_STORE } from './app.config';
import { ImageSource } from './image-source';

@Pipe({
  name: 'asyncImage',
  pure: false
})
export class AsyncImagePipe {
  imgSourceStore = inject(IMAGE_STORE) as ObservableStore<string, ImageSource>;
  transform(id: string): Observable<ImageSource> {
    return this.imgSourceStore.getOnce(id, { timeoutMs: 100 })
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  imports: [AsyncImagePipe, AsyncPipe]
})
export class App implements OnInit {
  protected readonly title = signal('image-store');

  imgSourceStore = inject(IMAGE_STORE)


  images = Array(30).fill(0).map((_, i) => ({
    name: `Image ${i + 1}`,
    index: i.toString(),
  }));

  ngOnInit() {
    let counter: number = 0;
    const intervalId = setInterval(() => {
      counter++;

      this.imgSourceStore.set(counter.toString(), {
        sceneImageUrl: `https://fastly.picsum.photos/id/835/200/300.jpg?hmac=P0UE0lbf-pAbtXKtn98GDElmyOKaljrh5G9Ga20LObw`,
      });
      if (counter >= 30) {
        clearInterval(intervalId);
      }
    }, 1000);


  }
}
