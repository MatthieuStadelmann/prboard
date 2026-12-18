/** A route as the stack holds it: only what leaving Log session reads and keeps. */
export type StackRoute = { key: string; name: string; params?: object };

/**
 * Where saving a log leaves the stack: Log session closes onto the Lift detail it came
 * from, which is told the saved log's id so it opens Sessions on that row (section 7).
 * A sheet after the save (the PR or the AMRAP sheet) opens over Lift detail, so closing
 * it lands there too. Without a Lift detail below (never expected), Log session just
 * closes.
 *
 * @param sheet - Its `key` must be new: the stack tells screens apart by key.
 */
export const buildStateAfterSave = <State extends { routes: StackRoute[]; index: number }>(
  state: State,
  savedLogId: string,
  sheet?: StackRoute,
): State => {
  const liftDetailIndex = state.routes.findLastIndex(({ name }) => name === 'LiftDetail');
  const below =
    liftDetailIndex === -1
      ? state.routes.slice(0, -1)
      : [
          ...state.routes.slice(0, liftDetailIndex),
          {
            ...state.routes[liftDetailIndex],
            params: { ...state.routes[liftDetailIndex].params, savedLogId },
          },
        ];
  const routes = sheet ? [...below, sheet] : below;
  return { ...state, routes, index: routes.length - 1 };
};
