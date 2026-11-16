import { lazy } from "react";

// The same loaders serve the boot and React; Three.js stays separately on demand.
const loaders = {
  Home: () => import("./pages/Home"),
  Library: () => import("./pages/Library"),
  Add: () => import("./pages/Add"),
  Settings: () => import("./pages/Settings"),
  Detail: () => import("./pages/Detail"),
  ProfileSelect: () => import("./ProfileSelect"),
};
export const Home = lazy(() =>
  loaders.Home().then((m) => ({ default: m.Home })),
);
export const Library = lazy(() =>
  loaders.Library().then((m) => ({ default: m.Library })),
);
export const Add = lazy(() => loaders.Add().then((m) => ({ default: m.Add })));
export const Settings = lazy(() =>
  loaders.Settings().then((m) => ({ default: m.Settings })),
);
export const Detail = lazy(() =>
  loaders.Detail().then((m) => ({ default: m.Detail })),
);
export const ProfileSelect = lazy(() =>
  loaders.ProfileSelect().then((m) => ({ default: m.ProfileSelect })),
);

export async function prepareConsole(
  progress: (done: number, total: number) => void,
) {
  let done = 0;
  const jobs = [
    ...Object.values(loaders).map((load) => () => load()),
    () => document.fonts.ready,
  ];
  progress(0, jobs.length);
  await Promise.all(
    jobs.map(async (load) => {
      await load();
      progress(++done, jobs.length);
    }),
  );
}
