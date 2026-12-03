import type { State } from '../State/State.ts'

export interface StateHandler<Args extends readonly unknown[]> {
  (state: State, ...args: Args): State | Promise<State>
}
