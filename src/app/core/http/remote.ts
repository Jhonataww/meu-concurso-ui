import { Signal, computed } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { messageOf } from './api-error';

export interface Remote<T> {
  data: Signal<T>;
  loading: Signal<boolean>;
  error: Signal<string>;
  reload: () => void;
}

export const remote = <T, P>(
  params: () => P | undefined,
  load: (params: P) => Observable<T>,
  initial: T,
): Remote<T> => {
  const resource = rxResource({
    params,
    stream: ({ params }) => load(params as P),
    defaultValue: initial,
  });

  return {
    data: computed(() => (resource.hasValue() ? resource.value() : initial)),
    loading: resource.isLoading,
    error: computed(() => (resource.error() ? messageOf(resource.error()) : '')),
    reload: () => {
      resource.reload();
    },
  };
};
