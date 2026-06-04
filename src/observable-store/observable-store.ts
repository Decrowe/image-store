import { BehaviorSubject, filter, first, map, Observable, timeout } from "rxjs";

type StoreEntry<T> =
  | { hasValue: false }
  | { hasValue: true; value: T };

/**
 * A reactive store for generic data.
 * This class allows you to set data values and retrieve them as observables.
 *
 * Example usage:
 * const store = new ObservableStore<string>();
 * store.set("image1", "data:image/png;base64,...");
 * const imageObservable = store.observe("image1");
 * imageObservable.subscribe(data => console.log(data), error => console.error(error));
 *
 * The getOnce method returns an observable that emits the data associated with the given key once.
 *
 * The observe method returns an observable that emits every value set for the given key.
 *
 * If the key is set later, subscribers will receive the value once it arrives.
 * Repeated set() calls update the same stream.
 */
export class ObservableStore<KeyType, DataType> {
  private subjects = new Map<KeyType, BehaviorSubject<StoreEntry<DataType>>>();

  /**
   * Get the BehaviorSubject for the given key, creating it if it doesn't exist.
   * If the subject was completed via delete() or clear(), a new subject is created.
   * @param key The key of the data.
   * @returns subject for the key
   */
  private getSubject(key: KeyType): BehaviorSubject<StoreEntry<DataType>> {
    let subject = this.subjects.get(key);
    if (subject?.closed) {
      this.subjects.delete(key);
      subject = undefined;
    }

    if (!subject) {
      subject = new BehaviorSubject<StoreEntry<DataType>>({ hasValue: false });
      this.subjects.set(key, subject);
    }
    return subject;
  }

  /**
   * Set a data value with the given key.
   *
   * If there are existing subscribers waiting for this key, they will receive the value.
   * Future subscribers will also receive the last registered value immediately.
   * @param key The key of the data to set.
   * @param data The data to set.
   */
  set(key: KeyType, data: DataType): void {
    this.getSubject(key).next({ hasValue: true, value: data });
  }

  /**
   * Delete the data associated with the given key.
   *
   * This completes the observable for the key and removes it from the store.
   * Active subscribers to the old observable will be completed, and a later set()
   * will recreate a new stream for that key.
   * @param key The key of the data to delete.
   */
  delete(key: KeyType): void {
    const subject = this.subjects.get(key);
    if (subject) {
      subject.complete();
      this.subjects.delete(key);
    }
  }

  /**
   * Returns whether the store contains an entry for the given key.
   * @param key The key to check.
   */
  has(key: KeyType): boolean {
    return this.subjects.has(key);
  }

  /**
   * Returns whether a value has been set for the given key.
   * @param key The key to check.
   */
  hasValue(key: KeyType): boolean {
    const subject = this.subjects.get(key);
    return subject?.value.hasValue ?? false;
  }

  /**
   * Returns the number of stored keys.
   */
  get size(): number {
    return this.subjects.size;
  }

  /**
   * Retrieve the next data value associated with the given key as a one-shot observable.
   *
   * If the data is not yet registered, the observable will emit the value once it is registered.
   * @param key The key of the data to retrieve.
   * @param options Optional timeout configuration.
   */
  getOnce(key: KeyType, options?: { timeoutMs?: number }): Observable<DataType> {
    let source$ = this.getSubject(key).pipe(
      filter((entry) => entry.hasValue),
      map((entry) => entry.value as DataType),
      first()
    );

    if (options?.timeoutMs != null) {
      source$ = source$.pipe(timeout({ first: options.timeoutMs }));
    }

    return source$;
  }

  /**
   * Get the current value for the given key without subscribing.
   *
   * Returns `undefined` when the key has no registered value.
   */
  getValue(key: KeyType): DataType | undefined {
    const subject = this.subjects.get(key);
    if (!subject || !subject.value.hasValue) {
      return undefined;
    }
    return subject.value.value;
  }

  /**
   * Observe the data associated with the given key.
   *
   * Returns a stream that emits every value set for the key.
   */
  observe(key: KeyType): Observable<DataType> {
    return this.getSubject(key).pipe(
      filter((entry) => entry.hasValue),
      map((entry) => entry.value as DataType)
    );
  }

  /**
   * Remove all stored data and complete any active subjects.
   */
  clear(): void {
    this.subjects.forEach((subject) => {
      if (!subject.closed) {
        subject.complete();
      }
    });
    this.subjects.clear();
  }
}
